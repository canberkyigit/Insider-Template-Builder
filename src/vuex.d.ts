declare module 'vuex' {
  import type { App } from 'vue';

  export interface Store<S> {
    state: S;
    commit(type: string, payload?: unknown): void;
  }

  export function createStore<S>(options: {
    state: () => S;
    mutations: Record<string, (state: S, payload?: any) => void>;
  }): Store<S> & {
    install(app: App): void;
  };

  export function useStore<S>(): Store<S>;
}
