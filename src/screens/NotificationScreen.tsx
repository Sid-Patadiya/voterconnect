import {StyleSheet, Text, View, FlatList, Image} from 'react-native';
import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {ThemeContext} from '@context/ThemeContext';
import BaseLayout from '@components/containers/BaseLayout';
import {Colors, Fonts, moderateScale} from '@utils/theme';
import {
  fetchAllNotificationApi,
  createNotificationApi,
  deleteNotificationApi,
  updateNotificationApi,
  fetchSingleNotificationApi,
} from '@services/apis';
import NotificationListItem from '@components/layout/NotificationListItem';
import {RootStackScreenProps} from '@utils/navigation';
import {NotificationItemType} from '@types';
import {Logger} from '@services/index';
import {NotificationImage} from '@assets/images';

const ROUTE_NAME = 'NotificationScreen';

const NotificationScreen: React.FC<
  RootStackScreenProps<'NotificationScreen'>
> = () => {
  const contextValue = useContext(ThemeContext);
  const [notifications, setNotifications] = useState<NotificationItemType[]>(
    [],
  );
  const [screenStatus, setScreenStatus] = useState<
    'screen-loading' | 'loading' | 'error' | 'success' | 'nothing'
  >('nothing');

  useEffect(() => {
    handleFetchNotifications();
  }, []);

  const handleFetchNotifications = async () => {
    try {
      setScreenStatus('loading');

      const result: NotificationItemType[] = (await fetchAllNotificationApi())
        .data;

      // Logger(ROUTE_NAME, result);
      // console.log(result)

      setNotifications(result);
      setScreenStatus('success');
    } catch (error) {
      setScreenStatus('error');
      Logger(ROUTE_NAME, error, true);
    }
  };

  const handleNotificationDelete = useCallback(
    async (e: NotificationItemType) => {
      setScreenStatus('success');
      try {
        // const abortctrl = new AbortSignal()

        const result = await deleteNotificationApi(e.id!);

        setNotifications(notifications.filter(ele => ele.id !== e.id));
        setScreenStatus('success');
      } catch (error) {
        setScreenStatus('error');
        Logger(ROUTE_NAME, error, true);
      }
    },
    [notifications],
  );

  return (
    <BaseLayout>
      <View style={{flex: 1}}>
        <FlatList
          data={notifications}
          keyExtractor={(_, index) => index.toString()}
          contentContainerStyle={{flexGrow: 1}}
          refreshing={screenStatus === 'loading'}
          onRefresh={() => handleFetchNotifications()}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          renderItem={({item, index}) => (
            <NotificationListItem
              item={item}
              key={`${index}`}
              index={index}
              onRefreshRequest={() => handleFetchNotifications()}
              onRequestDelete={handleNotificationDelete}
            />
          )}
          ItemSeparatorComponent={() => (
            <View
              style={{
                borderTopWidth: moderateScale(1),
                borderColor: Colors[contextValue?.currentAppTheme!].BORDER,
              }}
            />
          )}
          ListEmptyComponent={() => {
            return (
              <View
                style={{
                  flex: 1,
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: moderateScale(15),
                }}>
                <Image
                  source={{
                    uri: NotificationImage.uri,
                  }}
                  style={{
                    width: '70%',
                    height: undefined,
                    aspectRatio: 1,
                    alignSelf: 'center',
                  }}
                />

                <Text
                  style={{
                    fontFamily: Fonts.Bold,
                    fontSize: moderateScale(18),
                    color: Colors[contextValue?.currentAppTheme!].TEXT,
                  }}>
                  No Notifications...!
                </Text>
              </View>
            );
          }}
        />
      </View>
    </BaseLayout>
  );
};

export default NotificationScreen;
