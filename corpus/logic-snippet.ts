/**
 * logic-snippet.ts — Complex TypeScript function for benchmarking
 *
 * Implements a generic, type-safe dependency injection container with
 * lifecycle management, circular dependency detection, and lazy resolution.
 */

type Constructor<T = object> = new (...args: unknown[]) => T;
type Factory<T> = (container: Container) => T;
type Token<T> = Constructor<T> | symbol | string;

type Binding<T> =
  | { kind: 'singleton'; factory: Factory<T>; instance?: T }
  | { kind: 'transient'; factory: Factory<T> }
  | { kind: 'value'; value: T };

interface ContainerOptions {
  /** Enable strict circular dependency detection. Default: true */
  strictCircular?: boolean;
  /** Max resolution depth before throwing. Default: 50 */
  maxDepth?: number;
}

class CircularDependencyError extends Error {
  constructor(chain: string[]) {
    super(`Circular dependency detected: ${chain.join(' → ')}`);
    this.name = 'CircularDependencyError';
  }
}

class ResolutionError extends Error {
  constructor(token: string, cause?: unknown) {
    super(`Failed to resolve token "${token}": ${String(cause)}`);
    this.name = 'ResolutionError';
  }
}

export class Container {
  private readonly bindings = new Map<Token<unknown>, Binding<unknown>>();
  private readonly resolutionStack: string[] = [];
  private readonly options: Required<ContainerOptions>;

  constructor(options: ContainerOptions = {}) {
    this.options = {
      strictCircular: options.strictCircular ?? true,
      maxDepth: options.maxDepth ?? 50,
    };
  }

  // ---------------------------------------------------------------------------
  // Registration
  // ---------------------------------------------------------------------------

  bindSingleton<T>(token: Token<T>, factory: Factory<T>): this {
    this.bindings.set(token as Token<unknown>, { kind: 'singleton', factory: factory as Factory<unknown> });
    return this;
  }

  bindTransient<T>(token: Token<T>, factory: Factory<T>): this {
    this.bindings.set(token as Token<unknown>, { kind: 'transient', factory: factory as Factory<unknown> });
    return this;
  }

  bindValue<T>(token: Token<T>, value: T): this {
    this.bindings.set(token as Token<unknown>, { kind: 'value', value });
    return this;
  }

  // ---------------------------------------------------------------------------
  // Resolution
  // ---------------------------------------------------------------------------

  resolve<T>(token: Token<T>): T {
    const tokenStr = this.tokenToString(token);

    if (this.options.strictCircular) {
      if (this.resolutionStack.includes(tokenStr)) {
        throw new CircularDependencyError([...this.resolutionStack, tokenStr]);
      }

      if (this.resolutionStack.length >= this.options.maxDepth) {
        throw new ResolutionError(
          tokenStr,
          `Max resolution depth (${this.options.maxDepth}) exceeded`,
        );
      }
    }

    const binding = this.bindings.get(token as Token<unknown>);
    if (!binding) {
      throw new ResolutionError(tokenStr, 'No binding registered');
    }

    this.resolutionStack.push(tokenStr);
    try {
      return this.resolveBinding(binding) as T;
    } catch (err) {
      if (err instanceof CircularDependencyError || err instanceof ResolutionError) {
        throw err;
      }
      throw new ResolutionError(tokenStr, err);
    } finally {
      this.resolutionStack.pop();
    }
  }

  resolveAll<T>(tokens: Token<T>[]): T[] {
    return tokens.map((t) => this.resolve(t));
  }

  has(token: Token<unknown>): boolean {
    return this.bindings.has(token);
  }

  // ---------------------------------------------------------------------------
  // Child container (prototype-based scoping)
  // ---------------------------------------------------------------------------

  createChild(): Container {
    const child = new Container(this.options);
    for (const [token, binding] of this.bindings) {
      // Inherit parent bindings without cloning singleton state
      child.bindings.set(token, binding);
    }
    return child;
  }

  // ---------------------------------------------------------------------------
  // Introspection
  // ---------------------------------------------------------------------------

  listBindings(): Array<{ token: string; kind: Binding<unknown>['kind'] }> {
    return Array.from(this.bindings.entries()).map(([token, binding]) => ({
      token: this.tokenToString(token),
      kind: binding.kind,
    }));
  }

  // ---------------------------------------------------------------------------
  // Private helpers
  // ---------------------------------------------------------------------------

  private resolveBinding<T>(binding: Binding<T>): T {
    switch (binding.kind) {
      case 'value':
        return binding.value;

      case 'singleton': {
        if (binding.instance === undefined) {
          binding.instance = binding.factory(this);
        }
        return binding.instance;
      }

      case 'transient':
        return binding.factory(this);
    }
  }

  private tokenToString(token: Token<unknown>): string {
    if (typeof token === 'symbol') return token.toString();
    if (typeof token === 'string') return token;
    return token.name ?? String(token);
  }
}

// ---------------------------------------------------------------------------
// Example usage (illustrates API)
// ---------------------------------------------------------------------------

interface Logger {
  log(msg: string): void;
}

interface Database {
  query(sql: string): Promise<unknown[]>;
}

const TOKENS = {
  Logger: Symbol('Logger'),
  Database: Symbol('Database'),
} as const;

const container = new Container({ strictCircular: true });

container.bindSingleton<Logger>(TOKENS.Logger, () => ({
  log: (msg) => console.log(`[LOG] ${new Date().toISOString()} — ${msg}`),
}));

container.bindSingleton<Database>(TOKENS.Database, (c) => {
  const logger = c.resolve<Logger>(TOKENS.Logger);
  return {
    async query(sql: string) {
      logger.log(`Executing: ${sql}`);
      // Simulate async DB call
      await new Promise((r) => setTimeout(r, 10));
      return [{ id: 1, value: 'mock row' }];
    },
  };
});

export { container, TOKENS };
export type { Logger, Database, Container as IContainer };
