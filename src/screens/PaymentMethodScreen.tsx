import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  FlatList,
} from 'react-native';
import React, { useContext, useEffect, useRef, useState, useTransition } from 'react';
import { RootStackScreenProps } from '@utils/navigation';
import BaseLayout from '@components/containers/BaseLayout';
import { Colors, Fonts, moderateScale } from '@utils/theme';
import { ThemeContext } from '@context/ThemeContext';
import { useTranslation } from 'react-i18next';
import AntDesign from 'react-native-vector-icons/AntDesign';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import BaseButton from '@components/buttons/BaseButton';
import ActionSheet, { ActionSheetRef } from 'react-native-actions-sheet';
import {
  createNewPaymentOptionApi,
  fetchAllPaymentOptionsApi,
  updatePaymentOptionApi,
  deletePaymentOptionApi,
} from '@services/apis'
import { generateImageURL, Logger } from '@services/index';
import TabViewLazyLoader from '@components/loaders/TabViewLazyLoader';
import EmptyListContainer from '@components/containers/EmptyListContainer';
import ActionSheetButtonContainer from '@components/layout/ActionSheetButtonContainer';
import { useIsFocused } from '@react-navigation/native';

const ROUTE_NAME = 'PaymentMethodScreen';

const PaymentMethodScreen: React.FC<
  RootStackScreenProps<'PaymentMethodScreen'>
> = ({ navigation }) => {

  const { t } = useTranslation();
  const contextValue = useContext(ThemeContext);
  const theme = contextValue?.currentAppTheme!;
  const isFocused = useIsFocused();

  const styles = styling(theme);

  const actionSheetRef = useRef<ActionSheetRef>(null);
  const selectedPayment = useRef<any>(null);

  const [paymentOptions, setPaymentOptions] = useState<any[]>([]);
  const [screenStatus, setScreenStatus] = useState<'screen-loading' | 'loading' | 'error' | 'success' | 'nothing'>('nothing');

  useEffect(() => {
    isFocused && fetchPaymentOptions()
  }, [isFocused]);

  const toggleActionSheet = () =>
    actionSheetRef.current?.isOpen()
      ? actionSheetRef.current?.hide()
      : actionSheetRef.current?.show();

  const fetchPaymentOptions = async () => {
    try {
      setScreenStatus('loading');
      const results = (await fetchAllPaymentOptionsApi()).data;
      setPaymentOptions(results);
      setScreenStatus('nothing');
    } catch (error) {
      setScreenStatus('error');
      Logger(`${ROUTE_NAME}-fetchUsers`, error, true);
    }
  };

  
  const handleDeletePayment = async (callback: any) => {
    try {
      setScreenStatus('screen-loading');
      (await deletePaymentOptionApi(selectedPayment.current?.id)).data;
      const filteredUsers = paymentOptions.filter((ele) => ele.id !== selectedPayment.current?.id);
      setPaymentOptions(filteredUsers);
      callback && callback();
      setScreenStatus('nothing');
    } catch (error) {
      setScreenStatus('error');
      Logger(`${ROUTE_NAME}-fetchUsers`, error, true);
    }
  }

  if (screenStatus === 'loading' && paymentOptions.length === 0) {
    return (
      <BaseLayout>
        <TabViewLazyLoader />
      </BaseLayout>
    )
  }

  const ListContainer = ({ item, index }: { item: any; index: number; }) => {

    return (
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => {
          selectedPayment.current = item;
          actionSheetRef.current?.show();
        }}
        key={index.toString()}
      >
        <View style={styles.container}>
          <View style={{ flex: 0.3, justifyContent: 'center', alignItems : 'center' }}>
            <View style={styles.imageStyles}>
              <Image
                source={{
                  uri: generateImageURL(item?.lightThumbnail),
                }}
                resizeMode="cover"
                style={{
                  height: '100%',
                  width: '100%',
                  borderRadius: moderateScale(8),
                }}
              />
            </View>
            <View style={[styles.imageStyles,{position:'absolute', top: moderateScale(22), left: moderateScale(22)}]}>
              <Image
                source={{
                  uri: generateImageURL(item?.darkThumbnail),
                }}
                resizeMode="cover"
                style={{
                  height: '100%',
                  width: '100%',
                  borderRadius: moderateScale(8),
                }}
              />
            </View>
          </View>
          <View style={{ flex: 0.7, padding: moderateScale(20) }}>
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
                textAlign: 'left',
                textTransform: 'lowercase'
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
      <View style={styles.buttonContainer}>
        <BaseButton
          label={t('common:add_new_payment')}
          onPress={() => navigation.navigate('AddPaymentMethodScreen', { data: null })}
          style={styles.askQuestionButtonStyle}
          externalLabelStyle={{
            color: Colors.light.WHITE
          }}
        />
      </View>
      <FlatList
        data={paymentOptions}
        keyExtractor={(_, index) => index.toString()}
        overScrollMode={'never'}
        refreshing={false}
        onRefresh={() => fetchPaymentOptions()}
        contentContainerStyle={{ flexGrow: 1, paddingVertical: moderateScale(10) }}
        ListEmptyComponent={() => <EmptyListContainer />}
        ItemSeparatorComponent={() => (
          <View style={{ marginVertical: moderateScale(10), width: '100%', height: StyleSheet.hairlineWidth, backgroundColor: Colors.dark.DARK_GREY_COLOR }} />
        )}
        renderItem={({ item, index }) => <ListContainer key={index.toString()} index={index} item={item} />}
      />

      <ActionSheet
        containerStyle={{ backgroundColor: 'transparent', paddingHorizontal: moderateScale(15) }}
        ref={actionSheetRef}
        closeOnPressBack={false}
        closeOnTouchBackdrop={false}
        elevation={0}>
        <View style={styles.sheetContainer}>
          <ActionSheetButtonContainer
            onClickDelete={() => {
              toggleActionSheet();
              setTimeout(() => {
                handleDeletePayment(() => selectedPayment.current = null);
              }, 1000)
            }}
            onClickEdit={() => {
              toggleActionSheet();
              setTimeout(() => {
                navigation.navigate('AddPaymentMethodScreen', { data: selectedPayment.current })
              }, 1000)
            }}
            onClickCancel={() => {
              selectedPayment.current = null;
              toggleActionSheet();
            }}
            title={t('common:options')}
            positiveLabel={t('common:edit')}
            negativeLabel={t('common:delete')}
          />
        </View>
      </ActionSheet>
    </BaseLayout>
  );
};

export default PaymentMethodScreen;


const styling = (theme: 'dark' | 'light') =>
  StyleSheet.create({
    listContainer: {
      backgroundColor: Colors[theme].BACKGROUND,
      borderWidth: moderateScale(1.5),
      borderColor: Colors[theme].BORDER,
      borderRadius: moderateScale(10),
      padding: moderateScale(10),
      alignItems: 'center',
      justifyContent: 'center'
    },
    sheetContainer: {
      width: '100%',
      gap: moderateScale(10),
      paddingBottom: moderateScale(25),
    },
    labelStyle: {
      fontFamily: Fonts.SemiBold,
      fontSize: moderateScale(18),
      color: Colors[theme].TEXT,
      textAlign: 'left',
      textTransform: 'capitalize'
    },
    modalContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(0,0,0,0.3)',
    },
    modalBoxContainer: {
      width: '90%',
      padding: moderateScale(15),
      backgroundColor: Colors[theme].BACKGROUND,
      borderRadius: moderateScale(10),
      gap: moderateScale(10),
      borderWidth: moderateScale(1),
      borderColor: Colors[theme].BORDER
    },
    askQuestionButtonStyle: {
      backgroundColor: Colors[theme].PRIMARY_COLOR,
      height: moderateScale(52),
      borderRadius: moderateScale(10),
      borderWidth: StyleSheet.hairlineWidth + 0.2,
      borderColor: Colors[theme].BORDER,
    },
    buttonContainer: {
      padding: moderateScale(10),
      borderBottomWidth: 1,
      borderColor: Colors[theme].BORDER,
    },
    container: {
      flexDirection: 'row',
      alignItems: 'stretch',
      gap: moderateScale(10),
      width: '100%',
      paddingHorizontal: moderateScale(20),
      height: moderateScale(100)
    },
    disabledItem: {
      opacity: 0.3,
    },
    imageStyles: {
      width: moderateScale(80),
      height: moderateScale(75),
    },
  }
  );
