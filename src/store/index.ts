import { configureStore } from "@reduxjs/toolkit";
import illustratorReducer from "./illustratorSlice";

export const makeStore = () =>
  configureStore({
    reducer: {
      illustrator: illustratorReducer,
    },
    middleware: (getDefault) =>
      getDefault({
        serializableCheck: false,
      }),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
