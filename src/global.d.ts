type PendoMetadataValue = string | number | boolean | string[] | undefined;

interface PendoIdentityOptions {
  visitor: { id: string } & Record<string, PendoMetadataValue>;
  account?: { id: string } & Record<string, PendoMetadataValue>;
}

interface PendoInitializeOptions extends PendoIdentityOptions {
  buildId?: string;
}

interface PendoAgent {
  initialize: (options: PendoInitializeOptions) => void;
  identify: (options: PendoIdentityOptions) => void;
  clearSession: () => void;
}

declare const pendo: PendoAgent;
