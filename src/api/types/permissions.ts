export interface Permissions {
  player: boolean;
  lyrics: boolean;
  bible: boolean;
  media: boolean;
  streaming: boolean;
  chat: boolean;
  presentation: boolean;
  [key: string]: boolean;
}

export interface PermissionDenied {
  event: 'permission_denied';
  feature: string;
}
