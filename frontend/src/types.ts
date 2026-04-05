export interface DevDNARoast {
  personality_type: string;
  personality_label: string;
  personality_emoji: string;
  one_liner: string;
  verdict: string;
  crimes: string[];
  one_redeeming_quality: string;
  dev_score: number;
  dev_score_label: string;
  threat_level: ThreatLevel;
}

export type ThreatLevel = 'HARMLESS' | 'CHAOTIC' | 'CONCERNING' | 'UNHINGED' | 'ACTUAL_THREAT';

export interface DevStats {
  username: string;
  name: string;
  bio: string;
  location: string;
  company: string;
  avatar_url: string;
  followers: number;
  following: number;
  total_repos: number;
  finished_repos: number;
  abandoned_repos: number;
  forked_repos: number;
  most_used_language: string;
  languages_used: string[];
  language_counts: Record<string, number>;
  avg_repo_size_kb: number;
  total_stars: number;
  latest_commit_date: string | null;
  days_since_last_commit: number;
  tutorial_repos: number;
  unfinished_repos: number;
  account_age_years: number;
}

export interface DevDNAResponse {
  username: string;
  name: string;
  avatar_url: string;
  bio: string;
  stats: DevStats;
  roast: DevDNARoast;
}

export interface APIError {
  detail: string;
}
