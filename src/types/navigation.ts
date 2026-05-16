import { AutoClickStep } from "./autoclicker";

export type RootStackParamList = {
  Home: undefined;
  FloatingMenu: {
    scriptId?: string;
  };
  SaveScript: {
    scriptId?: string;
    name?: string;
    steps: AutoClickStep[];
  };
};
