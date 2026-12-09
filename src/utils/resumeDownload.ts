import { PORTFOLIO_DATA } from '../data/portfolioData';

export interface ResumeDownloadResult {
  status: 'downloaded' | 'pending';
  message: string;
}

/**
 * Downloads the configured resume PDF file when connected.
 * Never generates a fake resume or triggers a broken download when the PDF has not been supplied yet.
 */
export async function triggerResumeDownload(): Promise<ResumeDownloadResult> {
  const { filePath, downloadFileName } = PORTFOLIO_DATA.profile.resume;

  if (!filePath) {
    return {
      status: 'pending',
      message:
        'Resume PDF will be available once uploaded. Set resume.filePath in src/data/portfolioData.ts.',
    };
  }

  try {
    const response = await fetch(filePath, { method: 'HEAD' });
    const contentType = response.headers.get('content-type') ?? '';
    if (!response.ok || (contentType && !contentType.includes('pdf'))) {
      return {
        status: 'pending',
        message: `Resume PDF not found at ${filePath}. Please add your PDF file to public/.`,
      };
    }

    const link = document.createElement('a');
    link.href = filePath;
    link.download = downloadFileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    return {
      status: 'downloaded',
      message: `Downloading ${downloadFileName}`,
    };
  } catch {
    return {
      status: 'pending',
      message: `Unable to access ${filePath}. Verify the PDF exists in public/.`,
    };
  }
}
