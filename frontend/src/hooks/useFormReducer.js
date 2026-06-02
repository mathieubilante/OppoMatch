import { useReducer, useCallback } from 'react';

// Types d'actions pour le formulaire
export const FORM_ACTIONS = {
  SET_FIELD: 'SET_FIELD',
  SET_FIELDS: 'SET_FIELDS',
  TOGGLE_ARRAY_ITEM: 'TOGGLE_ARRAY_ITEM',
  RESET: 'RESET',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
  SET_LOADING: 'SET_LOADING'
};

// Réducteur générique pour formulaires
const formReducer = (state, action) => {
  switch (action.type) {
    case FORM_ACTIONS.SET_FIELD:
      return {
        ...state,
        data: {
          ...state.data,
          [action.payload.field]: action.payload.value
        },
        touched: {
          ...state.touched,
          [action.payload.field]: true
        }
      };

    case FORM_ACTIONS.SET_FIELDS:
      return {
        ...state,
        data: {
          ...state.data,
          ...action.payload
        }
      };

    case FORM_ACTIONS.TOGGLE_ARRAY_ITEM:
      const { field, item } = action.payload;
      const array = state.data[field] || [];
      return {
        ...state,
        data: {
          ...state.data,
          [field]: array.includes(item)
            ? array.filter(x => x !== item)
            : [...array, item]
        },
        touched: {
          ...state.touched,
          [field]: true
        }
      };

    case FORM_ACTIONS.RESET:
      return {
        data: action.payload || {},
        errors: {},
        touched: {},
        isLoading: false
      };

    case FORM_ACTIONS.SET_ERROR:
      return {
        ...state,
        errors: {
          ...state.errors,
          [action.payload.field]: action.payload.message
        }
      };

    case FORM_ACTIONS.CLEAR_ERROR:
      const { [action.payload]: _, ...rest } = state.errors;
      return {
        ...state,
        errors: rest
      };

    case FORM_ACTIONS.SET_LOADING:
      return {
        ...state,
        isLoading: action.payload
      };

    default:
      return state;
  }
};

export const useFormReducer = (initialData = {}) => {
  const [state, dispatch] = useReducer(formReducer, {
    data: initialData,
    errors: {},
    touched: {},
    isLoading: false
  });

  const setField = useCallback((field, value) => {
    dispatch({
      type: FORM_ACTIONS.SET_FIELD,
      payload: { field, value }
    });
  }, []);

  const setFields = useCallback((fields) => {
    dispatch({
      type: FORM_ACTIONS.SET_FIELDS,
      payload: fields
    });
  }, []);

  const toggleArrayItem = useCallback((field, item) => {
    dispatch({
      type: FORM_ACTIONS.TOGGLE_ARRAY_ITEM,
      payload: { field, item }
    });
  }, []);

  const reset = useCallback((data = {}) => {
    dispatch({
      type: FORM_ACTIONS.RESET,
      payload: data
    });
  }, []);

  const setError = useCallback((field, message) => {
    dispatch({
      type: FORM_ACTIONS.SET_ERROR,
      payload: { field, message }
    });
  }, []);

  const clearError = useCallback((field) => {
    dispatch({
      type: FORM_ACTIONS.CLEAR_ERROR,
      payload: field
    });
  }, []);

  const setLoading = useCallback((isLoading) => {
    dispatch({
      type: FORM_ACTIONS.SET_LOADING,
      payload: isLoading
    });
  }, []);

  return {
    state,
    setField,
    setFields,
    toggleArrayItem,
    reset,
    setError,
    clearError,
    setLoading,
    // Getters pratiques
    values: state.data,
    errors: state.errors,
    touched: state.touched,
    isLoading: state.isLoading
  };
};
