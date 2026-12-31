export async function checkLocalNetworkPermission(): Promise<PermissionState | 'denied'> {
  if (!navigator.permissions) {
    return 'denied';
  }
  try {
    const permission = await navigator.permissions.query({ name: 'local-network' as PermissionName });
    return permission.state;
  } catch {
    return 'denied';
  }
}
