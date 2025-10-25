export const getFriendlyErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    console.error("Caught error:", error);

    // Check for API key issues
    if (error.message.includes('API_KEY')) {
      return 'AI 서비스 연결에 문제가 발생했습니다. API 키 설정을 확인해주세요.';
    }
    // Check for network-related issues
    if (error.message.toLowerCase().includes('failed to fetch') || error.message.toLowerCase().includes('network request failed')) {
      return '네트워크 연결에 문제가 발생했습니다. 인터넷 연결을 확인하고 다시 시도해주세요.';
    }
    // Check for common HTTP status codes in error messages
    if (error.message.match(/\[(4|5)\d{2}\]/)) {
      return 'AI 서버와 통신하는 중 문제가 발생했습니다. 잠시 후 다시 시도해주세요.';
    }
    // Check for safety setting blocks
    if (error.message.includes('SAFETY')) {
      return '요청하신 내용이 안전 정책에 위배되어 답변을 생성할 수 없습니다. 다른 질문을 시도해주세요.';
    }

    // A more detailed generic error for other cases
    return `죄송합니다, 예상치 못한 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.\n\n세부 정보: ${error.message}`;
  }

  return '알 수 없는 오류가 발생했습니다. 잠시 후 다시 시도해주세요.';
};
