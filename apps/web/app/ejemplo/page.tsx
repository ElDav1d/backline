import {
  ApiStatusPublicScreen,
  readHealthOnServer,
} from '@/features/api-status/public'

export default async function PublicExamplePage() {
  const health = await readHealthOnServer()
  return <ApiStatusPublicScreen health={health} />
}
