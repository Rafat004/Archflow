export interface ProjectCollaboratorView {
  email: string;
  name: string | null;
  imageUrl: string | null;
}

export interface ProjectSharing {
  canManage: boolean;
  collaborators: ProjectCollaboratorView[];
}
