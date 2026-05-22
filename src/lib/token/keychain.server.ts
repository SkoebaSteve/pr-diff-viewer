import keytar from 'keytar'

const SERVICE_NAME = 'pr-diff-viewer'
const ACCOUNT_NAME = 'github-fine-grained-pat'

export async function saveGitHubPat(token: string): Promise<void> {
  await keytar.setPassword(SERVICE_NAME, ACCOUNT_NAME, token)
}

export async function getGitHubPat(): Promise<string | null> {
  return keytar.getPassword(SERVICE_NAME, ACCOUNT_NAME)
}

export async function deleteGitHubPat(): Promise<void> {
  await keytar.deletePassword(SERVICE_NAME, ACCOUNT_NAME)
}

export async function hasGitHubPat(): Promise<boolean> {
  const token = await getGitHubPat()
  return token != null && token.length > 0
}

export async function requireGitHubPat(): Promise<string> {
  const token = await getGitHubPat()

  if (token == null || token.length === 0) {
    throw new Error(
      'No GitHub token configured. Add a fine-grained PAT in Settings.',
    )
  }

  return token
}
