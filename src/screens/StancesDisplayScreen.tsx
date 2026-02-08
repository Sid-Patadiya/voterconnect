import {
  Alert,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useState, useCallback, useContext, useEffect, useLayoutEffect } from 'react';
import FontAwesome from 'react-native-vector-icons/FontAwesome5';
import BaseLayout from '@components/containers/BaseLayout';
import { Colors, Fonts, moderateScale } from '@utils/theme';
import { RootStackScreenProps } from '@utils/navigation';
import YoutubePlayer from 'react-native-youtube-iframe';
import { ThemeContext } from '@context/ThemeContext';
import { Logger, retriveVideoCode } from '@services/index';
import { useTranslation } from 'react-i18next';
import { useStore } from '@store/store';
import {
  Menu,
  MenuOptions,
  MenuOption,
  MenuTrigger,
} from 'react-native-popup-menu';
import { ILoadingType } from '@types';
import { deleteStanceApi } from '@services/apis';
import ScreenModalLoader from '@components/loaders/ScreenModalLoader';

const ROUTE_NAME = 'StancesDisplayScreen';

const StancesDisplayScreen: React.FC<RootStackScreenProps<'StancesDisplayScreen'>> = ({ navigation, route }) => {

  const StancesDetailsItem = route.params.stanceItem;

  const [playing, setPlaying] = useState(false);
  const [screenStatus, setScreenStatus] = useState<ILoadingType>('nothing');

  const contextValue = useContext(ThemeContext);
  const { t } = useTranslation();
  const store = useStore();
  const styles = styling(contextValue?.currentAppTheme!);

  const userDetails = store.userDetails;

  useLayoutEffect(() => {
    (userDetails?.role === 'ADMIN' || userDetails?.role === 'SUPERADMIN') &&
      navigation.setOptions({
        headerRight: () => {
          return (
            <Menu style={styles.headerLabelContainerStyle}>
              <MenuTrigger>
                <View style={{ width: moderateScale(40), alignItems: 'flex-end', paddingVertical: moderateScale(10) }}>
                  <FontAwesome
                    name='ellipsis-v'
                    size={moderateScale(22)}
                    color={Colors[contextValue?.currentAppTheme!].TEXT}
                  />
                </View>
              </MenuTrigger>
              <MenuOptions>
                <MenuOption
                  style={{
                    height: moderateScale(40),
                    borderBottomWidth: 1,
                    borderColor: Colors[contextValue?.currentAppTheme!].BORDER,
                    paddingHorizontal: moderateScale(20),
                    justifyContent: 'center'
                  }} onSelect={handleStanceDelete}>
                  <Text style={[styles.headerLabelStyle, { color: Colors.dark.RED }]}>{t('common:delete')}</Text>
                </MenuOption>
                <MenuOption style={{ height: moderateScale(40), paddingHorizontal: moderateScale(20), justifyContent: 'center' }} onSelect={handleNewsEdit} >
                  <Text style={styles.headerLabelStyle}>{t('common:edit')}</Text>
                </MenuOption>
              </MenuOptions>
            </Menu>
          );
        },
      });
  }, [navigation]);

  const handleNewsEdit = useCallback(() => {
    navigation.navigate('AddStancesScreen', { StancesDetailsItem });
  }, [StancesDetailsItem]);

  const handleStanceDelete = useCallback(() => {

    async function confirmDeleteStance() {
      try {
        setScreenStatus('screen-loading');

        const result = (await deleteStanceApi(StancesDetailsItem?.id!)).data;

        Logger(`${ROUTE_NAME}-handleStanceDelete`, result);
        setScreenStatus('nothing');
        navigation.goBack();
      } catch (error) {
        setScreenStatus('error');
        Logger(`${ROUTE_NAME}-handleStanceDelete`, error, true);
      }
    }

    Alert.alert(t('common:delete_stance'), t('common:delete_user_warn').concat(StancesDetailsItem?.name || 'Stance').concat('?'), [
      {
        text: t('common:cancel'),
        onPress: () => null,
      },
      {
        text: t('common:delete'),
        onPress: () => confirmDeleteStance(),
      },
    ]);

  }, [StancesDetailsItem]);

  const onStateChange = useCallback((state: string) => {
    if (state === 'ended') {
      setPlaying(false);
      console.log('video has finished playing!');
    }
  }, []);

  return (
    <BaseLayout>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
          paddingHorizontal: moderateScale(20),
          paddingTop: moderateScale(50),
        }}>
        <View style={styles.listContainer}>
          <View
            style={{
              backgroundColor: Colors[contextValue?.currentAppTheme!].BORDER,
              alignItems: 'stretch',
            }}>
            <YoutubePlayer
              height={moderateScale(200)}
              play={true}
              videoId={retriveVideoCode(StancesDetailsItem.link!)}
              onChangeState={onStateChange}
              contentScale={1}
            />
          </View>
          <View
            style={{
              flexGrow: 1,
              backgroundColor: Colors[contextValue?.currentAppTheme!].BACKGROUND,
              justifyContent: 'center',
              gap: moderateScale(10),
              paddingVertical: moderateScale(18)
            }}>
            <Text numberOfLines={3} style={styles.descriptionStyle}>
              {StancesDetailsItem.description}
            </Text>
          </View>
        </View>
      </ScrollView>

      <ScreenModalLoader isVisiable={screenStatus === 'screen-loading'} />
    </BaseLayout>
  );
};

export default StancesDisplayScreen;

const styling = (theme: 'dark' | 'light') => StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: moderateScale(15),
  },
  listContainer: {
    backgroundColor: Colors[theme].BACKGROUND,
    // height: moderateScale(285),
    width: '100%',
    borderRadius: moderateScale(18),
    overflow: 'hidden',
    borderWidth: moderateScale(0.6),
    borderCurve: 'circular',
    borderColor: Colors[theme].BORDER,
    elevation: 1,
    shadowColor: Colors[theme].TEXT,
  },
  titleStyle: {
    fontFamily: Fonts.SemiBold,
    fontSize: moderateScale(16),
    textAlign: 'center',
    textTransform: 'uppercase',
    alignSelf: 'center',
    color: Colors[theme].TEXT,
  },
  descriptionStyle: {
    fontFamily: Fonts.Medium,
    fontSize: moderateScale(13.5),
    textAlign: 'center',
    alignSelf: 'center',
    color: Colors[theme].TEXT,
    width: '85%',
  },
  headerLabelStyle: {
    fontFamily: Fonts.SemiBold,
    fontSize: moderateScale(16.5),
    color: Colors[theme].PRIMARY_COLOR,
  },
  headerLabelContainerStyle: {
    position: 'absolute',
    right: moderateScale(15)
  },
});
