import { configureStore } from '@reduxjs/toolkit';
import boardReducer from './boardSlice';

// REDUX INITIALIZATION
export const store = configureStore({
  reducer: { board: boardReducer },
});