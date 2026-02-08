import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React, {
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useState,
} from 'react';
import BaseLayout from '@components/containers/BaseLayout';
import {Colors, Fonts, moderateScale} from '@utils/theme';
import FastImage from 'react-native-fast-image';
import {RootStackScreenProps} from '@utils/navigation';
import {ThemeContext} from '@context/ThemeContext';
import {CommonActions} from '@react-navigation/native';
import {useTranslation} from 'react-i18next';
import {generateImageURL, Logger} from '@services/index';
import {useStore} from '@store/store';
import {
  Menu,
  MenuOptions,
  MenuOption,
  MenuTrigger,
} from 'react-native-popup-menu';
import {ILoadingType} from '@types';
import ScreenModalLoader from '@components/loaders/ScreenModalLoader';
import FontAwesome from 'react-native-vector-icons/FontAwesome5';
import {deleteNewsApi} from '@services/apis';
import {EventRegister} from 'react-native-event-listeners';
import WebView from 'react-native-webview';

const ROUTE_NAME = 'NewsWebDetails';

const NewsWebDetails: React.FC<RootStackScreenProps<'NewsWebDetails'>> = ({
  navigation,
  route,
}) => {
  const url = route.params.url;

  const [isWebViewLoaderVisible, setIsWebViewLoaderVisible] = useState(true);

  const contextValue = useContext(ThemeContext);
  const {t} = useTranslation();
  const store = useStore();
  const styles = styling(contextValue?.currentAppTheme!);

  const userDetails = store.userDetails;

  const hideWebViewLoader = () => {
    setIsWebViewLoaderVisible(false);
  };

  return (
    <BaseLayout>
      <WebView
        source={{uri: url}}
        onLoad={() => {
          hideWebViewLoader();
        }}
      />
      {isWebViewLoaderVisible && (
        <View
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            width: '100%',
            height:'100%',
            flex: 1,
          }}>
          <ActivityIndicator color={Colors.dark.PRIMARY_COLOR} size={'large'}/>
        </View>
      )}
    </BaseLayout>
  );
};

export default NewsWebDetails;

const styling = (theme: 'light' | 'dark') =>
  StyleSheet.create({
    imageContainer: {
      width: '100%',
      height: moderateScale(240),
      backgroundColor: Colors[theme].LIGHT_GREY,
    },
    titleContainer: {
      padding: moderateScale(20),
      gap: moderateScale(20),
    },
    titleTextStyle: {
      fontFamily: Fonts.SemiBold,
      fontSize: moderateScale(17),
      color: Colors[theme].TEXT,
      textAlign: 'left',
    },
    descriptionTextStyle: {
      fontFamily: Fonts.SemiBold,
      fontSize: moderateScale(14.5),
      color: Colors[theme].TEXT,
      textAlign: 'left',
    },
    deviderStyle: {
      borderTopWidth: StyleSheet.hairlineWidth + 5,
      borderColor: Colors[theme].PRIMARY_LIGHT_COLOR,
    },
    headerLabelStyle: {
      fontFamily: Fonts.SemiBold,
      fontSize: moderateScale(16.5),
      color: Colors[theme].PRIMARY_COLOR,
    },
    headerLabelContainerStyle: {
      position: 'absolute',
      right: moderateScale(12),
      paddingHorizontal: moderateScale(10),
      paddingVertical: moderateScale(3),
    },
  });
