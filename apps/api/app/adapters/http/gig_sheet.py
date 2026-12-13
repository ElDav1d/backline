from datetime import date
from typing import Annotated

from fastapi import APIRouter, Depends, Path
from pydantic import BaseModel, Field

from app.adapters.http.asker import Email
from app.adapters.http.dependencies import get_gig_sheet_repository
from app.adapters.http.errors import errors
from app.application import gig_sheet
from app.application.gig_sheet import GigSheetView
from app.application.ports import GigSheetRepository
from app.domain.gig_sheet import Decision, Provider
from app.domain.permissions import Action

router = APIRouter(tags=["gig_sheet"])

Link = Annotated[str, Path(max_length=128)]
Name = Annotated[str, Field(min_length=1, max_length=200)]
GigSheets = Annotated[GigSheetRepository, Depends(get_gig_sheet_repository)]


class BandResponse(BaseModel):
    id: int
    name: str


class DecisionResponse(BaseModel):
    band: int
    decision: Decision
    declared_by: str


class PieceResponse(BaseModel):
    id: int
    name: str
    provided_by: Provider | None
    band: int | None
    decisions: list[DecisionResponse]


class GigSheetResponse(BaseModel):
    link: str
    gig_date: date
    bands: list[BandResponse]
    pieces: list[PieceResponse]
    actions: list[Action]


class GigSheetEdit(BaseModel):
    gig_date: date


class PieceAddition(BaseModel):
    name: Name


class ProviderChoice(BaseModel):
    provided_by: Provider
    # The band that provides it, when a band does.
    band: int | None = None


class BandDecisionBody(BaseModel):
    decision: Decision
    declared_by: Name


class GigSheetCopy(BaseModel):
    gig_date: date


def answer(view: GigSheetView) -> GigSheetResponse:
    return GigSheetResponse(
        link=view.gig_sheet.link,
        gig_date=view.gig_sheet.gig_date,
        bands=[BandResponse(id=band.id, name=band.name) for band in view.bands],
        pieces=[
            PieceResponse(
                id=piece.id,
                name=piece.name,
                provided_by=piece.provided_by,
                band=piece.band_id,
                decisions=[
                    DecisionResponse(
                        band=decision.band_id,
                        decision=decision.decision,
                        declared_by=decision.declared_by,
                    )
                    for decision in view.decisions
                    if decision.piece_id == piece.id
                ],
            )
            for piece in view.pieces
        ],
        actions=view.actions,
    )


@router.get("/gig-sheets/{link}", responses=errors(403, 404))
def read_gig_sheet(link: Link, email: Email, gig_sheets: GigSheets) -> GigSheetResponse:
    return answer(gig_sheet.read_gig_sheet(link, email, gig_sheets=gig_sheets))


@router.patch("/gig-sheets/{link}", responses=errors(403, 404, 422))
def edit_gig_sheet(
    link: Link, body: GigSheetEdit, email: Email, gig_sheets: GigSheets
) -> GigSheetResponse:
    return answer(
        gig_sheet.edit_gig_sheet(link, email, body.gig_date, gig_sheets=gig_sheets)
    )


@router.post("/gig-sheets/{link}/pieces", responses=errors(403, 404, 422))
def edit_piece(
    link: Link, body: PieceAddition, email: Email, gig_sheets: GigSheets
) -> GigSheetResponse:
    return answer(gig_sheet.edit_piece(link, email, body.name, gig_sheets=gig_sheets))


@router.put(
    "/gig-sheets/{link}/pieces/{piece}/provider", responses=errors(403, 404, 422)
)
def set_who_provides(
    link: Link, piece: int, body: ProviderChoice, email: Email, gig_sheets: GigSheets
) -> GigSheetResponse:
    return answer(
        gig_sheet.set_who_provides(
            link, email, piece, body.provided_by, body.band, gig_sheets=gig_sheets
        )
    )


@router.put(
    "/gig-sheets/{link}/pieces/{piece}/decisions/{band}",
    responses=errors(403, 404, 422),
)
def say_accepts_shared_or_brings_own(
    link: Link,
    piece: int,
    band: int,
    body: BandDecisionBody,
    email: Email,
    gig_sheets: GigSheets,
) -> GigSheetResponse:
    return answer(
        gig_sheet.say_accepts_shared_or_brings_own(
            link,
            email,
            piece,
            band,
            body.decision,
            body.declared_by,
            gig_sheets=gig_sheets,
        )
    )


@router.post(
    "/gig-sheets/{link}/copies", status_code=201, responses=errors(403, 404, 422)
)
def copy_gig_sheet(
    link: Link, body: GigSheetCopy, email: Email, gig_sheets: GigSheets
) -> GigSheetResponse:
    return answer(
        gig_sheet.copy_gig_sheet(link, email, body.gig_date, gig_sheets=gig_sheets)
    )
