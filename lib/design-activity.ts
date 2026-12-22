export type DesignActivity = {
  runId: string;
  stage: "started" | "processing" | "complete" | "failed";
  message: string;
};
