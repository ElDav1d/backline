from zoneinfo import ZoneInfo

from app.domain.gig_sheet import GigSheet


def gig_time_zone(gig_sheet: GigSheet) -> ZoneInfo:
    """The time zone of the venue, in which the date and the times of the gig
    are kept. Every gig is in Madrid's for now: this is the only place that
    says so."""
    return ZoneInfo("Europe/Madrid")
