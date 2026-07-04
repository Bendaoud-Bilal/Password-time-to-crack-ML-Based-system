import zxcvbn from "zxcvbn";

export interface PasswordResult {
  score: number;
  crack_time: string;
  crack_time_seconds: number;
  feedback: {
    warning: string;
    suggestions: string[];
  };
  sequence: any[];
}

export function analyzePassword(password: string): PasswordResult {
  const result = zxcvbn(password);
  
  return {
    score: result.score,
    crack_time: result.crack_times_display.offline_slow_hashing_1e4_per_second,
    crack_time_seconds: result.crack_times_seconds.offline_slow_hashing_1e4_per_second,
    feedback: {
      warning: result.feedback.warning || "",
      suggestions: result.feedback.suggestions || []
    },
    sequence: result.sequence
  };
}

export function getScoreLabel(score: number): string {
  const labels = ["Very Weak", "Weak", "Fair", "Strong", "Very Strong"];
  return labels[score] || "Unknown";
}
