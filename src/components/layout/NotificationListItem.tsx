import {StyleSheet, Text, View, FlatList, Animated, Image} from 'react-native';
import React, {
  memo,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import {ThemeContext} from '@context/ThemeContext';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import BaseTouchableButton from '@components/buttons/BaseTouchableButton';
import AntDesign from 'react-native-vector-icons/AntDesign';
import {Colors, DEVICE_WIDTH, Fonts, moderateScale} from '@utils/theme';
import {NotificationItemType} from '@types';
import {verifyRoleChangeRequest} from '@services/apis/auth';
import {Logger, triggerToastMessage} from '@services/index';
import {useTranslation} from 'react-i18next';
import {axiosInstance} from '@utils/api';
import {
  NotificationIcon1,
  NotificationIcon2,
  NotificationIcon3,
} from '@assets/images';
import FastImage from 'react-native-fast-image';

interface NotificationListItemProps {
  item: NotificationItemType;
  index: number;
  onRequestDelete?: (item: NotificationItemType) => void;
  onRefreshRequest?: () => void;
}

const NotificationListItem: React.FC<NotificationListItemProps> = ({
  item,
  index,
  onRequestDelete,
  onRefreshRequest,
}) => {
  const swipeableRow = useRef<Swipeable>(null);
  const contextValue = useContext(ThemeContext);
  const [screenStatus, setScreenStatus] = useState<
    'screen-loading' | 'loading' | 'error' | 'success' | 'nothing'
  >('nothing');
  let timer = useRef<number | undefined | any>(undefined).current;

  const styles = styling(contextValue?.currentAppTheme!);
  const {t} = useTranslation();

  const closeRow = () => {
    swipeableRow.current?.close();
  };

  const renderRightActions = (
    process: Animated.AnimatedInterpolation<string | number>,
    dragX: Animated.AnimatedInterpolation<string | number>,
    itemID: number,
  ) => {
    const scale = dragX?.interpolate({
      inputRange: [-100, 0],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    });

    return (
      <Animated.View style={{...styles.deleteButton, transform: [{scale}]}}>
        <BaseTouchableButton
          style={{
            height: '100%',
            width: '100%',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onPress={() => {
            onRequestDelete && onRequestDelete(item);
            closeRow();
          }}>
          <Text style={styles.deleteText}>Delete</Text>
        </BaseTouchableButton>
      </Animated.View>
    );
  };

  const onClickAcceptDecline = (
    item: NotificationItemType,
    status: 'D' | 'A',
  ) => {
    clearTimeout(timer);

    timer = setTimeout(() => handleAcceptDecline(item, status), 500);
  };

  const CHECK_CONDITION = useMemo(() => {
    return (
      (item.type === 'ROLE_CHANGE' || item.type === 'rolechange') &&
      item.isRead !== '1'
    );
  }, [item]);

  const handleAcceptDecline = useCallback(
    async (item: NotificationItemType, status: 'D' | 'A') => {
      try {
        setScreenStatus('screen-loading');

        const body = JSON.stringify({
          notification: item.id,
          userId: item.userId,
          status: status,
        });

        console.log(body);
        // return;


        const result = (await verifyRoleChangeRequest(body)).data;

        if (status === 'D') {
          triggerToastMessage({
            message: t('messages:user_role_change_decline'),
            isPositive: true,
            type: 'success',
          });
        } else {
          triggerToastMessage({
            message: t('messages:user_role_change'),
            isPositive: true,
            type: 'success',
          });
        }

        onRefreshRequest && onRefreshRequest!();
        setScreenStatus('success');
      } catch (error) {
        setScreenStatus('error');
        Logger('NotificationListItem', JSON.stringify(error), true);
      }
    },
    [item, CHECK_CONDITION],
  );

  const ICON = useMemo(() => {
    switch (item.type) {
      case 'QNA':
        return NotificationIcon1.uri;
      case 'rolechange':
      case 'ROLE_CHANGE':
        return NotificationIcon3.uri;
      default:
        return NotificationIcon2.uri;
    }
  }, [item]);

  return (
    <Swipeable
      ref={swipeableRow}
      friction={2}
      rightThreshold={40}
      //   onSwipeableWillOpen={closeRow}
      renderRightActions={(progress, dragX) =>
        renderRightActions(progress, dragX, 4)
      }>
      <View style={{width: DEVICE_WIDTH}}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'stretch',
            justifyContent: 'space-between',
            height: undefined,
            width: '100%',
            paddingVertical: moderateScale(12),
          }}>
          <View
            style={{
              flex: 0.16,
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}>
            <FastImage
              source={{
                uri: ICON,
                priority: FastImage.priority.high
              }}
              resizeMode={'contain'}
              style={{
                width: moderateScale(30),
                height: moderateScale(30),
              }}
            />
          </View>
          <View
            style={{
              flex: 0.84,
              justifyContent: 'center',
              alignItems: 'flex-start',
              flexDirection: 'column',
              alignSelf: 'stretch',
              gap: moderateScale(6),
            }}>
            <Text
              numberOfLines={1}
              style={[
                styles.messageStyle,
                {fontFamily: Fonts.Bold, fontSize: moderateScale(18)},
              ]}>
              {item.title}
            </Text>
            <Text numberOfLines={2} style={styles.messageStyle}>
              {item.description}
            </Text>
          </View>
        </View>

        {CHECK_CONDITION && (
          <View style={styles.btnContainer}>
            <BaseTouchableButton
              onPress={() => onClickAcceptDecline(item, 'A')}>
              <Text
                style={{
                  fontFamily: Fonts.Medium,
                  fontSize: moderateScale(14.8),
                  color: Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR,
                }}>
                {t('common:accept')}
              </Text>
            </BaseTouchableButton>
            <BaseTouchableButton
              onPress={() => onClickAcceptDecline(item, 'D')}>
              <Text
                style={{
                  fontFamily: Fonts.Medium,
                  fontSize: moderateScale(14.8),
                  color: Colors[contextValue?.currentAppTheme!].RED,
                }}>
                {t('common:decline')}
              </Text>
            </BaseTouchableButton>
          </View>
        )}
      </View>
    </Swipeable>
  );
};

export default memo(NotificationListItem);

const styling = (theme: 'dark' | 'light') =>
  StyleSheet.create({
    messageStyle: {
      fontFamily: Fonts.SemiBold,
      fontSize: moderateScale(14.5),
      color: Colors[theme].TEXT,
      textAlign: 'left',
      maxWidth: '95%',
    },
    deleteButton: {
      backgroundColor: Colors.light.RED,
      width: moderateScale(105),
      height: '100%',
    },
    deleteText: {
      color: Colors.light.WHITE,
      fontFamily: Fonts.SemiBold,
      fontSize: moderateScale(15),
    },
    btnContainer: {
      width: '100%',
      right: moderateScale(15),
      // marginHorizontal: moderateScale(18),
      paddingVertical: moderateScale(2),
      marginBottom: moderateScale(12),
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: moderateScale(18),
    },
  });
