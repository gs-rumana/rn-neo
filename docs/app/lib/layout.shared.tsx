import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { appName, blocksUrl, gitConfig } from './shared';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      // JSX supported
      title: appName,
    },
    links: [{ text: 'Blocks', url: blocksUrl }],
    githubUrl: `https://github.com/${gitConfig.user}/${gitConfig.repo}`,
  };
}
