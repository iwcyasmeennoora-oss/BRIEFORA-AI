import { BriefFormData, PROJECT_TYPES, SelectedBriefFile } from '../types/briefWizard';

export type StepFieldErrors = Record<string, string>;

export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_EXTENSIONS = new Set(['pdf', 'docx', 'png', 'jpg', 'jpeg']);
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png',
  'image/jpeg',
]);

export function getProjectTypeLabel(id: BriefFormData['projectType']): string {
  const match = PROJECT_TYPES.find((item) => item.id === id);
  return match ? match.label : 'Not selected';
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function validateReferenceFile(file: File): {
  valid: boolean;
  error?: string;
  record?: SelectedBriefFile;
} {
  const nameParts = file.name.split('.');
  const extension = nameParts.length > 1 ? nameParts[nameParts.length - 1].toLowerCase() : '';

  const hasValidExt = ALLOWED_EXTENSIONS.has(extension);
  const hasValidMime = !file.type || ALLOWED_MIME_TYPES.has(file.type.toLowerCase());

  if (!hasValidExt || !hasValidMime) {
    return {
      valid: false,
      error: `"${file.name}" is not a supported format. Please select PDF, DOCX, PNG, or JPG/JPEG files only.`,
    };
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `"${file.name}" (${formatFileSize(file.size)}) exceeds the 5 MB per-file limit.`,
    };
  }

  return {
    valid: true,
    record: {
      id: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
      name: file.name,
      size: file.size,
      type: file.type || extension.toUpperCase(),
      extension: extension.toUpperCase(),
    },
  };
}

export function getAllowedMimeTypeForExtension(extension: string): string {
  switch (extension.toLowerCase()) {
    case 'pdf':
      return 'application/pdf';
    case 'docx':
      return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    case 'png':
      return 'image/png';
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    default:
      return 'application/octet-stream';
  }
}

export function sanitizeStorageFileName(fileName: string): string {
  const parts = fileName.split('.');
  const rawExt = parts.length > 1 ? parts.pop()!.toLowerCase() : '';
  const baseName = parts.join('.') || 'file';
  const cleanedBase = baseName
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'file';
  const cleanedExt = rawExt.replace(/[^a-z0-9]/g, '').slice(0, 10);
  return cleanedExt ? `${cleanedBase}.${cleanedExt}` : cleanedBase;
}

export function validateWizardStep(step: number, data: BriefFormData): StepFieldErrors {
  const errors: StepFieldErrors = {};

  switch (step) {
    case 1: {
      if (!data.projectType) {
        errors.projectType = 'Please select one project type to continue.';
      }
      break;
    }

    case 2: {
      if (!data.businessName.trim()) {
        errors.businessName = 'Please enter your business or organisation name.';
      }
      if (!data.industry.trim()) {
        errors.industry = 'Please enter your industry or sector.';
      }
      if (!data.targetAudience.trim()) {
        errors.targetAudience = 'Please describe your primary target audience.';
      }
      if (!data.businessDescription.trim()) {
        errors.businessDescription = 'Please provide a brief description of your business.';
      }
      break;
    }

    case 3: {
      if (!data.whatToBuild.trim()) {
        errors.whatToBuild = 'Please describe what you want to build.';
      }
      if (!data.problemToSolve.trim()) {
        errors.problemToSolve = 'Please describe the problem you are trying to solve.';
      }
      if (!data.objectives.trim()) {
        errors.objectives = 'Please list your main project objectives.';
      }
      break;
    }

    case 4: {
      if (data.requiredFeatures.length === 0 && !data.otherFeatures.trim()) {
        errors.requiredFeatures =
          'Please select at least one capability or specify custom features below.';
      }
      break;
    }

    case 5: {
      if (!data.preferredDeadline.trim()) {
        errors.preferredDeadline = 'Please select your preferred delivery timeframe.';
      }
      break;
    }

    case 6: {
      // Reference files are optional; individual file selection validates type & size.
      break;
    }

    default:
      break;
  }

  return errors;
}

export function validateAllWizardSteps(data: BriefFormData): {
  firstInvalidStep: number | null;
  errorsByStep: Record<number, StepFieldErrors>;
} {
  const errorsByStep: Record<number, StepFieldErrors> = {};
  let firstInvalidStep: number | null = null;

  for (let step = 1; step <= 6; step += 1) {
    const stepErrors = validateWizardStep(step, data);
    if (Object.keys(stepErrors).length > 0) {
      errorsByStep[step] = stepErrors;
      if (firstInvalidStep === null) {
        firstInvalidStep = step;
      }
    }
  }

  return { firstInvalidStep, errorsByStep };
}

export function generateDemoReferenceId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `DEMO-BRF-${suffix}`;
}
