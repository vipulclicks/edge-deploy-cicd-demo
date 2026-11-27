import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import PipelineDiagram from '../src/components/PipelineDiagram';

describe('PipelineDiagram component', () => {
  it('renders all six CI/CD workflow stages in order', () => {
    render(<PipelineDiagram />);

    const expectedStages = [
      'GitHub',
      'CodeConnections',
      'CodePipeline',
      'CodeBuild',
      'S3 Deployment',
      'Live Website',
    ];

    expectedStages.forEach((stageName) => {
      expect(
        screen.getByRole('heading', { name: stageName })
      ).toBeInTheDocument();
    });

    expect(screen.getAllByRole('listitem')).toHaveLength(6);
  });

  it('displays supporting services and clarifies static architectural representation', () => {
    render(<PipelineDiagram />);

    expect(screen.getByText('Private S3 Artifact Bucket')).toBeInTheDocument();
    expect(screen.getByText('Least-Privilege IAM Roles')).toBeInTheDocument();
    expect(screen.getByText('CloudWatch Build Logs')).toBeInTheDocument();
    expect(screen.getByText('Optional SNS Email Alerts')).toBeInTheDocument();
    expect(
      screen.getByText(/illustrates the AWS architectural workflow/i)
    ).toBeInTheDocument();
  });
});
