import { moved } from '@/kd/app/moved';

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

// The app's map is the home page (owner, 2026-12-11: the map is the home page).
export default async function Page({ searchParams }: Props) {
  await moved('/', searchParams);
}
