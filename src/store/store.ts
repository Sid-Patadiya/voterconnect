import {FocusedRouteType, JerrodDetailsType, UserDetailsType} from '@types';
import {create} from 'zustand';
import {fetchAllQuestionApi} from '@services/apis';
import {Logger} from '@services/index';

type intialStateProps = {
  userDetails: null | UserDetailsType;
  jerrodDetails: null | JerrodDetailsType;
  loading: boolean;
  chats: [];
  chatsLoading: boolean;
  CurrentFocusedRoute: FocusedRouteType;
  storeDetails: (e: UserDetailsType) => void;
  storeJerrodDetails: (e: JerrodDetailsType) => void;
  clearDetails: () => void;
  toggleCurrentFocusedRoute: (e: FocusedRouteType) => void;
  fetchChats: (catID: number | string) => void;
};

export const useStore = create<intialStateProps>(set => ({
  userDetails: null,
  jerrodDetails: null,
  loading: false,
  chats: [],
  chatsLoading: false,
  CurrentFocusedRoute: 'ProfileScreen',
  storeDetails: (e: UserDetailsType) => {
    set(prevState => ({...prevState, userDetails: e}));
  },
  storeJerrodDetails: (e: JerrodDetailsType) => {
    set(prevState => ({...prevState, jerrodDetails: e}));
  },
  clearDetails: () => {
    set({userDetails: null, loading: false});
  },
  toggleCurrentFocusedRoute: (e: FocusedRouteType) => {
    set(prevState => ({...prevState, CurrentFocusedRoute: e}));
  },
  fetchChats: async catID => {
    try {
      set(prevState => ({...prevState, chatsLoading: true}));
      const response = (await fetchAllQuestionApi({categoryId: catID})).data;
      set(prevState => ({...prevState, chatsLoading: false, chats: response}));
    } catch (error) {
      Logger('fetchChats:', error, true);
      set(prevState => ({...prevState, chatsLoading: false}));
    }
  },
}));
