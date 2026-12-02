export function transitionActiveUser(
  currentUserId: string | null,
  nextUserId: string | null,
  clearQueue: () => void,
): string | null {
  if (currentUserId !== nextUserId) {
    clearQueue();
  }
  return nextUserId;
}
