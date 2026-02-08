import { FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useCallback, useContext, useState, useEffect } from 'react';
import BaseLayout from '@components/containers/BaseLayout';
import { Colors, Fonts, moderateScale } from '@utils/theme';
import FastImage from 'react-native-fast-image';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { RootStackNavigationProps, TopTabScreenProps } from '@utils/navigation';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { ThemeContext } from '@context/ThemeContext';
import ScreenLabelTab from '@components/others/ScreenLabelTab';
import ScreenModalLoader from '@components/loaders/ScreenModalLoader';
import {
  fetchAllStancesApi,
  changeOrderStanceApi,
} from '@services/apis';
import { Logger, createVideoThumbnailURL } from '@services/index';
import { useTranslation } from 'react-i18next';
import { StanceItemType } from '@types';
import TabViewLazyLoader from '@components/loaders/TabViewLazyLoader';
import EmptyListContainer from '@components/containers/EmptyListContainer';
import DraggableFlatList, {
  ScaleDecorator,
} from "react-native-draggable-flatlist";
import { useStore } from '@store/store';

const ROUTE_NAME = 'StancesScreen';

const StancesScreen: React.FC<TopTabScreenProps<'StancesScreen'>> = () => {
  const navigation = useNavigation<RootStackNavigationProps>();
  const contextValue = useContext(ThemeContext);
  const { t } = useTranslation();
  const isFocused = useIsFocused();
  const store = useStore();

  const [stances, setStances] = useState<StanceItemType[]>([]);
  const [screenStatus, setScreenStatus] = useState<'screen-loading' | 'loading' | 'error' | 'success' | 'nothing'>('nothing');

  const styles = styling(contextValue?.currentAppTheme!);

  useEffect(() => {
    isFocused && handleFetchStances();
  }, [isFocused]);

  const handleFetchStances = async () => {
    try {
      setScreenStatus('loading');
      const result: StanceItemType[] = (await fetchAllStancesApi()).data;

      setStances(result);
      setScreenStatus('nothing');
    } catch (error) {
      setScreenStatus('error');
      Logger(`${ROUTE_NAME}-FetchEvents`, error, true);
    }
  };

  const handleChangeOrder = async (data: StanceItemType[]) => {
    try {

      const seqOrders = data.map((ele) => ele.id);

      const result = (await changeOrderStanceApi({ id: seqOrders })).data;
      console.log("ORDER CHANGE SUCCESSFULLY");
    } catch (error) {
      Logger(`${ROUTE_NAME}-handleChangeOrder`, error, true);
    }
  };

  const renderItem = ({ item, drag, isActive }: { item: StanceItemType; drag: () => void; isActive: boolean; }) => {
    return (
      <ScaleDecorator>
        <TouchableOpacity
          style={styles.listContainer}
          activeOpacity={0.9}
          accessible={true}
          accessibilityRole={'tab'}
          role={'tab'}
          onLongPress={() => {
            if (store.userDetails?.role === 'ADMIN' || store.userDetails?.role === 'SUPERADMIN') {
              drag()
            }
          }}
          disabled={isActive}
          onPress={() => navigation.navigate('StancesDisplayScreen', { stanceItem: item })}
        >
          <View
            style={{
              flex: 0.64,
              backgroundColor:
                Colors[contextValue?.currentAppTheme!].BORDER,
              justifyContent: 'center',
              alignItems: 'center',
              overflow: 'hidden',
            }}>
            <>
              <FastImage
                source={{
                  uri: createVideoThumbnailURL(item.link!, 'maxresdefault'),
                  priority: FastImage.priority.high
                }}
                style={{
                  width: '100%',
                  height: '100%',
                }}
                resizeMode={'cover'}
              />
            </>

            <FontAwesome
              name="play"
              size={moderateScale(35)}
              color={Colors[contextValue?.currentAppTheme!].TEXT_REVERSE}
              style={{ position: 'absolute' }}
            />
          </View>
          <View
            style={{
              flex: 0.36,
              backgroundColor:
                Colors[contextValue?.currentAppTheme!].BACKGROUND,
              justifyContent: 'center',
              gap: moderateScale(10),
            }}>
            <Text numberOfLines={1} style={styles.titleStyle}>
              {item.name}
            </Text>
            <Text numberOfLines={3} style={styles.descriptionStyle}>
              {item.description}
            </Text>
          </View>
        </TouchableOpacity>
      </ScaleDecorator>
    );
  };

  return (
    <BaseLayout>
      <ScreenLabelTab label={t('common:stances')} width={moderateScale(100)} />
      <ScreenModalLoader isVisiable={screenStatus === 'screen-loading'} />


      <View style={{ flex: 1 }}>
        {(screenStatus === 'loading') ?
          (
            <BaseLayout>
              <TabViewLazyLoader />
            </BaseLayout>
          )
          :
          (
            <DraggableFlatList
              data={stances}
              onDragEnd={({ data }) => {
                setStances(data);
                handleChangeOrder(data);
              }}
              keyExtractor={(_, index) => index.toString()}
              contentContainerStyle={styles.container}
              overScrollMode={'never'}
              refreshControl={
                <RefreshControl
                  refreshing={false}
                  onRefresh={() => handleFetchStances()}
                />
              }
              renderItem={renderItem}
              ItemSeparatorComponent={() => (
                <View style={{ margin: moderateScale(8) }} />
              )}
              ListEmptyComponent={() => <EmptyListContainer />}
            />
          )
        }
      </View>
    </BaseLayout>
  );
};

export default StancesScreen;

const styling = (theme: 'light' | 'dark') =>
  StyleSheet.create({
    container: {
      flexGrow: 1,
      padding: moderateScale(15),
    },
    listContainer: {
      backgroundColor: Colors[theme].BACKGROUND,
      height: moderateScale(280),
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
      width: '90%'
    },
    descriptionStyle: {
      fontFamily: Fonts.Medium,
      fontSize: moderateScale(13.5),
      textAlign: 'center',
      alignSelf: 'center',
      color: Colors[theme].TEXT,
      width: '90%'
    },
  });
