import {AsyncStorageGetItem, AsyncStorageSetItem} from '@services/async';
import {APP_THEME, DARK_THEME, LIGHT_THEME, SHOW_TABS} from '@utils/constants';
import React, {
  createContext,
  useState,
  PropsWithChildren,
  useEffect,
} from 'react';

type ThemeContextType = {
  currentAppTheme: 'light' | 'dark';
  isShowTabs: boolean;
  toggleDarkMode: () => void;
  toggleShowTabs: () => void;
};

export const ThemeContext = createContext<ThemeContextType | undefined>(
  undefined,
);

const ThemeContextProvider = ({children}: PropsWithChildren<{}>) => {
  const [currentAppTheme, setCurrentAppTheme] = useState<'light' | 'dark'>(LIGHT_THEME);
  const [isShowTabs, setIsShowTabs] = useState<boolean>(true);

  useEffect(() => {
    checkCurrentTheme();
  }, []);

  async function checkCurrentTheme() {
    const theme = await AsyncStorageGetItem(APP_THEME);
    const showTabs = await AsyncStorageGetItem(SHOW_TABS);

    if (theme === DARK_THEME) setCurrentAppTheme(DARK_THEME);

    (showTabs === null || showTabs === 'true') ? setIsShowTabs(true) : setIsShowTabs(false);
  }

  const toggleDarkMode = async () => {
    if(currentAppTheme === 'dark'){
      setCurrentAppTheme(LIGHT_THEME);
      await AsyncStorageSetItem(APP_THEME, LIGHT_THEME);
    } else {
      setCurrentAppTheme(DARK_THEME);
      await AsyncStorageSetItem(APP_THEME, DARK_THEME);
    }
  }

  const toggleShowTabs = async () => {
    if(isShowTabs){
      await AsyncStorageSetItem(SHOW_TABS, 'false');
    } else {
      await AsyncStorageSetItem(SHOW_TABS, 'true');
    }
    setIsShowTabs(!isShowTabs);
  }

  return (
    <ThemeContext.Provider
      value={{currentAppTheme, isShowTabs, toggleDarkMode, toggleShowTabs}}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeContextProvider;
