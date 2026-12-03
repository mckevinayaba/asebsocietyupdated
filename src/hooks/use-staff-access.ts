import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMember } from "@/hooks/use-member";
import { getMyAccess } from "@/lib/secretariat.functions";

// Navigation hint only: decides which staff shortcuts to show. Real access is enforced in the database.
export function useStaffAccess() {
  const { user } = useMember();
  const fetchAccess = useServerFn(getMyAccess);
  const q = useQuery({ queryKey: ["my-access", user?.id], queryFn: () => fetchAccess(), enabled: !!user, staleTime: 60_000 });
  return { secretariat: !!user && q.data?.secretariat === true, editor: !!user && q.data?.editor === true };
}
