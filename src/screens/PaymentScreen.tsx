import {
  Image,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Linking,
  FlatList
} from 'react-native';
import React, { useContext, useEffect, useState } from 'react';
import BaseLayout from '@components/containers/BaseLayout';
import { Colors, Fonts, moderateScale } from '@utils/theme';
import { ThemeContext } from '@context/ThemeContext';
import { useTranslation } from 'react-i18next';
import { fetchAllPaymentOptionsApi } from '@services/apis';
import { generateImageURL, Logger } from '@services/index';
import TabViewLazyLoader from '@components/loaders/TabViewLazyLoader';
import EmptyListContainer from '@components/containers/EmptyListContainer';

const ROUTE_NAME = 'PaymentScreen';

const PaymentScreen: React.FC = () => {

  const contextValue = useContext(ThemeContext);
  const { t } = useTranslation();

  const theme = contextValue?.currentAppTheme!;

  const [paymentOptions, setPaymentOptions] = useState<any[]>([]);
  const [screenStatus, setScreenStatus] = useState<boolean>(false);

  useEffect(() => {
    fetchPaymentOptions()
  }, []);

  const fetchPaymentOptions = async () => {
    try {
      setScreenStatus(true);
      const results = (await fetchAllPaymentOptionsApi()).data;
      setPaymentOptions(results);
      setScreenStatus(false);
    } catch (error) {
      setScreenStatus(false);
      Logger(`${ROUTE_NAME}-fetchUsers`, error, true);
    }
  };

  const openWebLink = (item: any) => {
    // Open the URL in the default browser
    Linking.openURL(item?.link)
      .catch(err => console.error('An error occurred', err));
  };

  if (screenStatus) {
    return (
      <BaseLayout>
        <TabViewLazyLoader />
      </BaseLayout>
    )
  }

  const ListContainer = ({ item, index }: { item: any; index: number; }) => {

    return (
      <TouchableOpacity
        onPress={() => openWebLink(item)}
        activeOpacity={0.8}
        key={index.toString()}
      >
        <View
          style={[styles.container]}>
          <View style={styles.imageStyles}>
            <Image
              source={{
                uri: theme === 'dark' ? generateImageURL(item?.darkThumbnail) : generateImageURL(item?.lightThumbnail),
              }}
              resizeMode="cover"
              style={{
                height: '100%',
                width: '100%',
                borderRadius: moderateScale(8),
              }}
            />
          </View>
          <View>
            <Text
              numberOfLines={1}
              style={{
                fontFamily: Fonts.SemiBold,
                color: Colors[theme].TEXT,
                fontSize: moderateScale(18),
              }}>
              {item.name}
            </Text>
            <Text
              numberOfLines={1}
              style={{
                fontFamily: Fonts.SemiBold,
                color: Colors[theme].DARK_GREY_COLOR,
                fontSize: moderateScale(14),
                textAlign : 'left',
                textTransform : 'lowercase',
              }}>
              {t(`placeholders:pay_with`)} {item?.name}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    )
  }

  return (
    <BaseLayout>
      <FlatList
        data={paymentOptions}
        keyExtractor={(_, index) => index.toString()}
        overScrollMode={'never'}
        refreshing={false}
        onRefresh={() => fetchPaymentOptions()}
        contentContainerStyle={{ flexGrow: 1, paddingVertical: moderateScale(10), paddingHorizontal: moderateScale(20) }}
        ListEmptyComponent={() => <EmptyListContainer />}
        ItemSeparatorComponent={() => (
          <View style={{ margin: moderateScale(8) }} />
        )}
        renderItem={({ item, index }) => <ListContainer item={item} index={index} key={index.toString()} />}
      />
    </BaseLayout>
  );
};

export default PaymentScreen;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: moderateScale(22),
    width: '95%',
    alignSelf: 'center',
    marginTop: moderateScale(15),
    overflow : 'hidden',
  },
  disabledItem: {
    opacity: 0.3,
  },
  imageStyles: {
    width: moderateScale(80),
    height: moderateScale(75),
  },
});
