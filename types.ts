export interface EducationalContent {
  title: string;
  source: string;
  summary: string;
}

export interface HealthInfoResponse {
  query: string;
  main_entity: string;
  intent?: string;
  educational_content: EducationalContent[];
  related_topics: string[];
}

export interface SuggestionsResponse {
  suggestions: string[];
}
