import { combineReducers, configureStore } from "@reduxjs/toolkit";
import btData from "./slices/btData.slice"

/* Combine reducers */
const rootReducer = combineReducers({
    btData
});


export const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false, // Disables the check entirely
    }),
});

/* Types */
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;