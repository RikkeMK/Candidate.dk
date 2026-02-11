export function toChatErrorMessage(error: unknown): string {
  if (error instanceof Error && "statusCode" in error) {
    const statusCode = (error as { statusCode?: number }).statusCode;
    if (statusCode === 429) {
      return "The system is currently receiving too many requests. Please try again in a moment.";
    }
  }

  return error instanceof Error
    ? error.message
    : "An error occurred while processing your request. Please try again.";
}
