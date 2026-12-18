export interface RedirectRuleEntry {
  lineNumber: number;
  raw: string;
  source: string;
  target: string;
  status: string;
  syntaxDynamic: boolean;
}

export interface RedirectAuditResult {
  totalRules: number;
  staticRules: number;
  syntaxDynamicRules: number;
  effectiveDynamicRules: number;
  misplacedStaticAfterDynamic: RedirectRuleEntry[];
  rules: RedirectRuleEntry[];
}

export const CLOUDFLARE_DYNAMIC_REDIRECTS_HARD_LIMIT = 100;
export const LOCAL_DYNAMIC_REDIRECTS_GUARD_LIMIT = 90;

function isDynamicPattern(source: string, target: string): boolean {
  return source.includes('*') || target.includes('*') || /:[a-zA-Z0-9_]+/.test(source) || /:[a-zA-Z0-9_]+/.test(target);
}

export function auditRedirectsContent(content: string, label = '_redirects'): RedirectAuditResult {
  const lines = content.split(/\r?\n/);
  const rules: RedirectRuleEntry[] = [];
  const seenSources = new Set<string>();

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    const parts = trimmed.split(/\s+/);
    if (parts.length !== 3) {
      throw new Error(`[Redirects Guard] ${label} line ${i + 1} invalid rule format: "${trimmed}"`);
    }
    const [source, target, status] = parts;
    if (!source.startsWith('/')) {
      throw new Error(`[Redirects Guard] ${label} line ${i + 1} source must start with '/': "${trimmed}"`);
    }
    if (source === target) {
      throw new Error(`[Redirects Guard] ${label} line ${i + 1} has a self-redirect loop: "${trimmed}"`);
    }
    if (!/^(301|302|303|307|308|200)!?$/.test(status)) {
      throw new Error(`[Redirects Guard] ${label} line ${i + 1} invalid status code "${status}": "${trimmed}"`);
    }
    if (seenSources.has(source)) {
      throw new Error(`[Redirects Guard] ${label} line ${i + 1} duplicate source path "${source}"`);
    }
    seenSources.add(source);

    rules.push({
      lineNumber: i + 1,
      raw: trimmed,
      source,
      target,
      status,
      syntaxDynamic: isDynamicPattern(source, target)
    });
  }

  const staticRules = rules.filter((r) => !r.syntaxDynamic).length;
  const syntaxDynamicRules = rules.filter((r) => r.syntaxDynamic).length;

  // Cloudflare classifies every rule appearing at or after the first dynamic (* or :name) rule as dynamic.
  const firstDynamicIdx = rules.findIndex((r) => r.syntaxDynamic);
  const effectiveDynamicRules = firstDynamicIdx === -1 ? 0 : rules.length - firstDynamicIdx;
  const misplacedStaticAfterDynamic =
    firstDynamicIdx === -1 ? [] : rules.slice(firstDynamicIdx + 1).filter((r) => !r.syntaxDynamic);

  if (misplacedStaticAfterDynamic.length > 0) {
    const firstBad = misplacedStaticAfterDynamic[0];
    throw new Error(
      `[Redirects Guard] ${label}: ${misplacedStaticAfterDynamic.length} static rule(s) appear after a dynamic rule (first at line ${firstBad.lineNumber}: "${firstBad.raw}"). Cloudflare counts trailing rules as dynamic (effective dynamic count = ${effectiveDynamicRules}). Move static rules above dynamic rules.`
    );
  }

  if (syntaxDynamicRules > LOCAL_DYNAMIC_REDIRECTS_GUARD_LIMIT || effectiveDynamicRules > LOCAL_DYNAMIC_REDIRECTS_GUARD_LIMIT) {
    throw new Error(
      `[Redirects Guard] ${label}: Dynamic rules (${Math.max(syntaxDynamicRules, effectiveDynamicRules)}) exceed local limit of ${LOCAL_DYNAMIC_REDIRECTS_GUARD_LIMIT} (Cloudflare hard cap is ${CLOUDFLARE_DYNAMIC_REDIRECTS_HARD_LIMIT}).`
    );
  }

  return {
    totalRules: rules.length,
    staticRules,
    syntaxDynamicRules,
    effectiveDynamicRules,
    misplacedStaticAfterDynamic,
    rules
  };
}
