import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Alert,
  FlatList,
} from 'react-native';
import React, {
  useContext,
  useCallback,
  useRef,
  useState,
  useEffect,
  useMemo,
} from 'react';
import BaseLayout from '@components/containers/BaseLayout';
import {
  Colors,
  DEVICE_HEIGHT,
  DEVICE_WIDTH,
  Fonts,
  moderateScale,
} from '@utils/theme';
import FastImage from 'react-native-fast-image';
import { TopTabScreenProps } from '@utils/navigation';
import { ThemeContext } from '@context/ThemeContext';
import ScreenLabelTab from '@components/others/ScreenLabelTab';
import ActionSheet, { ActionSheetRef } from 'react-native-actions-sheet';
import { useTranslation } from 'react-i18next';
import { EndorsementsItemType, ImageResponseType } from '@types';
import { Logger, displayErrorMessage, generateImageURL } from '@services/index';
import EndorsementEditModal from '@components/layout/EndorsementEditModal';
import AddEndorsementComponent from '@components/layout/AddEndorsementComponent';
import {
  createEndorsementApi,
  deleteEndorsementApi,
  fetchAllEndorsementsApi,
  updateEndorsementApi,
} from '@services/apis/endorsment';
import ActionSheetButtonContainer from '@components/layout/ActionSheetButtonContainer';
import TabViewLazyLoader from '@components/loaders/TabViewLazyLoader';
import ScreenModalLoader from '@components/loaders/ScreenModalLoader';
import EmptyListContainer from '@components/containers/EmptyListContainer';
import { useStore } from '@store/store';
import SheetImagePickerComponent from '@components/layout/SheetImagePickerComponent';

const ROUTE_NAME = 'EndorsementsScreen';
const IMAGE_BOX_WIDTH = Math.floor(DEVICE_WIDTH / 3);

const EndorsementsScreen: React.FC<
  TopTabScreenProps<'EndorsementsScreen'>
> = () => {
  const [isModalVisible, setIsModalVisible] = useState<boolean>(false);
  const [selectedEndorsement, setSelectedEndorsement] = useState<EndorsementsItemType | null>(null);
  const [endorsements, setEndorsements] = useState<EndorsementsItemType[]>([]);
  const [screenStatus, setScreenStatus] = useState<
    'screen-loading' | 'loading' | 'error' | 'success' | 'nothing'
  >('nothing');
  const [isSheetOpen, setIsSheetOpen] = useState<boolean>(false);
  const [selectedSheetImage, setSelectedSheetImage] =
    useState<string | null>(null);
  const [selectedNewImage, setSelectedNewImage] =
    useState<null | ImageResponseType>(null);

  const store = useStore();
  const contextValue = useContext(ThemeContext);
  const { t } = useTranslation();
  // const isFocused = useIsFocused();
  const actionSheetRef = useRef<ActionSheetRef>(null);

  const userDetails = store.userDetails;
  const styles = styling(contextValue?.currentAppTheme!);

  useEffect(() => {
    handleFetchEndorsements();
  }, []);

  const handleFetchEndorsements = async () => {
    try {
      setScreenStatus('loading');
      const result: EndorsementsItemType[] = (await fetchAllEndorsementsApi())
        .data;

      setEndorsements(result);
      setScreenStatus('nothing');
    } catch (error) {
      setScreenStatus('error');
      Logger(`${ROUTE_NAME}-FetchEvents`, error, true);
    }
  };

  const onSubmitDetails = useCallback(
    (e: EndorsementsItemType, isUpdate?: boolean) => {
      isUpdate ? handleEndorsementUpdate(e) : handleAddEndorsement(e);
    },
    [selectedEndorsement],
  );

  const handleAddEndorsement = async (e: EndorsementsItemType) => {
    try {
      setScreenStatus('screen-loading');

      const body = {
        name: e.name,
        position: e.position,
        description: e.position,
      };

      const result = (await createEndorsementApi(body)).data;

      setEndorsements(prev => [...prev, result]);
      setScreenStatus('nothing');
    } catch (error) {
      setScreenStatus('error');
      Logger(`${ROUTE_NAME}-onSubmitDetails`, error, true);
      displayErrorMessage(error);
    }
  };

  const handleEndorsementDelete = async () => {
    try {
      setScreenStatus('screen-loading');

      const result = (await deleteEndorsementApi(selectedEndorsement?.id!))
        .data;

      setEndorsements(
        endorsements.filter(
          (ele: EndorsementsItemType) => ele.id !== selectedEndorsement?.id,
        ),
      );
      Logger(`${ROUTE_NAME}-handleEndorsementDelete`, result);
      setSelectedEndorsement(null);
      setScreenStatus('nothing');
    } catch (error) {
      setScreenStatus('error');
      Logger(`${ROUTE_NAME}-handleEndorsementDelete`, error, true);
      displayErrorMessage(error);
    }
  };

  const handleEndorsementUpdate = async (e: EndorsementsItemType) => {
    try {
      setScreenStatus('screen-loading');

      const BODY = {
        name: e.name,
        position: e.position,
        description: e.position,
      };

      if (e?.thumbnail && e?.thumbnail?.length > 0) {
        // BODY.append('thumbnail', e.thumbnail);
        BODY['thumbnail'] = e.thumbnail;
      }

      const result = (await updateEndorsementApi(e?.id!, BODY)).data;

      setIsModalVisible(false);
      setScreenStatus('nothing');
      handleFetchEndorsements();
    } catch (error) {
      setScreenStatus('error');
      Logger(`${ROUTE_NAME}-handleEndorsementUpdate`, error, true);
      displayErrorMessage(error);
    }
  };

  const EndorsementContainer = useCallback(
    ({
      item,
      disabled = false,
    }: {
      item: EndorsementsItemType;
      disabled?: boolean;
    }) => {

      // console.log("=======  ================================================================");
      // console.log("CONTAINER IMAGE", item?.thumbnail, disabled)
      // console.log("generateImageURL CONTAINER IMAGE", generateImageURL(`${item.thumbnail}`), selectedEndorsement && generateImageURL(selectedEndorsement?.thumbnail!))
      // console.log("=======  ================================================================");

      return (
        <TouchableOpacity
          style={styles.listContainer}
          activeOpacity={0.9}
          accessible={true}
          disabled={disabled}
          accessibilityRole={'tab'}
          role={'tab'}
          onPress={() => {
            console.log(item);

            if (
              userDetails?.role &&
              (userDetails?.role === 'ADMIN' ||
                userDetails?.role === 'SUPERADMIN')
            ) {
              setSelectedEndorsement(item);
              toggleActionSheet();
            }
          }}>
          {item.thumbnail && (
            <View style={styles.imageContainer}>
                <FastImage
                  source={{
                    uri: generateImageURL(`${item.thumbnail}`),
                    priority: FastImage.priority.high
                  }}
                  key={`${item.thumbnail}-${disabled}`}
                  style={{
                    width: '100%',
                    height: '100%',
                  }}
                  resizeMode={'cover'}
                />
            </View>
          )}
          <View
            style={{
              width: '100%',
              backgroundColor:
                Colors[contextValue?.currentAppTheme!].BACKGROUND,
              justifyContent: 'center',
              alignItems: 'center',
              gap: moderateScale(10),
              flexDirection: 'row',
              paddingHorizontal: moderateScale(15),
              paddingVertical: moderateScale(20),
            }}>
            <Text numberOfLines={2} style={styles.titleStyle}>
              {item.name}
            </Text>
            {/* <Text numberOfLines={2} style={styles.descriptionStyle}>
              {item.position}
            </Text> */}
          </View>
        </TouchableOpacity>
      );
    },
    [styles, userDetails?.role, contextValue?.currentAppTheme, selectedEndorsement],
  );

  const handleDeleteEndorsementAlert = useCallback(() => {
    toggleActionSheet();

    Alert.alert(
      t('common:delete_endorsement'),
      t('common:delete_endorsement_warn').concat(
        ` ${selectedEndorsement?.name} ?`,
      ),
      [
        {
          text: t('common:cancel'),
          onPress: () => null,
        },
        {
          text: t('common:confirm'),
          onPress: () => handleEndorsementDelete(),
        },
      ],
    );
  }, [selectedEndorsement]);

  const onActionClickEdit = useCallback(() => {
    toggleActionSheet();
    setTimeout(() => setIsModalVisible(true), 1200);
  }, [selectedEndorsement]);

  const onChooseSheetImage = useCallback((e: string) => {
    e === 'None' ? setSelectedSheetImage(null) : setSelectedSheetImage(e);
    setIsSheetOpen(false);
  }, []);

  const toggleActionSheet = () =>
    actionSheetRef.current?.isOpen()
      ? actionSheetRef.current?.hide()
      : actionSheetRef.current?.show();

  const renderMainComponent = () => {

    if (screenStatus === 'loading') {
      return (
        <BaseLayout>
          <TabViewLazyLoader />
        </BaseLayout>
      );
    }

    return (
      <FlatList
        data={endorsements}
        keyExtractor={(_, index) => index.toString()}
        overScrollMode={'never'}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
        keyboardDismissMode={'on-drag'}
        refreshing={false}
        onRefresh={() => handleFetchEndorsements()}
        renderItem={({ item, index }) => (
          <EndorsementContainer item={item} key={`${index}-${item}`} />
        )}
        ListHeaderComponent={() => (
          <AddEndorsementComponent
            onClickAddEndorsement={onSubmitDetails}
            onClickSelectImage={() => setIsSheetOpen(true)}
          />
        )}
        ListEmptyComponent={() => <EmptyListContainer />}
        ItemSeparatorComponent={() => (
          <View style={{ margin: moderateScale(5) }} />
        )}
      />
    );
  };

  return (
    <BaseLayout>
      <ScreenLabelTab
        label={t('common:endorsements')}
        width={moderateScale(148)}
      />

      <ScreenModalLoader isVisiable={screenStatus === 'screen-loading'} />

      <EndorsementEditModal
        isLoading={screenStatus === 'screen-loading'}
        endorsementItem={selectedEndorsement!}
        isVisible={isModalVisible && !isSheetOpen}
        selectedSheetImage={selectedSheetImage}
        onClickCancel={() => setIsModalVisible(false)}
        onClickSave={onSubmitDetails}
        onClickImageUpload={() => setIsSheetOpen(true)}
      />

      {isSheetOpen ? (
        userDetails !== null && (
          <SheetImagePickerComponent
            onClickClose={() => setIsSheetOpen(false)}
            onChooseImage={onChooseSheetImage}
          />
        )
      ) : (
        <View style={{ flex: 1, flexGrow: 1 }}>{renderMainComponent()}</View>
      )}

      <ActionSheet
        containerStyle={{ backgroundColor: 'transparent', alignItems: 'center' }}
        ref={actionSheetRef}
        closeOnPressBack={false}
        closeOnTouchBackdrop={false}
        elevation={0}>
        <View style={styles.sheetContainer}>
          <EndorsementContainer item={selectedEndorsement!} disabled={true} key={`${endorsements.length+1}-${selectedEndorsement}`} />

          <View>
            <ActionSheetButtonContainer
              onClickEdit={onActionClickEdit}
              onClickCancel={() => toggleActionSheet()}
              onClickDelete={handleDeleteEndorsementAlert}
              title={t('common:endorsement_options')}
              positiveLabel={t('common:edit')}
              negativeLabel={t('common:delete')}
            />
          </View>
        </View>
      </ActionSheet>
    </BaseLayout>
  );
};

export default EndorsementsScreen;

const styling = (theme: 'dark' | 'light') =>
  StyleSheet.create({
    mainHeading: {
      fontSize: moderateScale(24),
      color: Colors[theme].TEXT,
      fontFamily: Fonts.SemiBold,
    },
    container: {
      flexGrow: 1,
      padding: moderateScale(15),
    },
    listContainer: {
      backgroundColor: Colors[theme].BACKGROUND,
      width: '100%',
      borderRadius: moderateScale(18),
      overflow: 'hidden',
      borderWidth: moderateScale(0.6),
      borderCurve: 'circular',
      borderColor: Colors[theme].DARK_GREY_COLOR,
      elevation: 1,
      shadowColor: Colors[theme].TEXT,
    },
    titleStyle: {
      fontFamily: Fonts.Medium,
      fontSize: moderateScale(15),
      alignSelf: 'center',
      color: Colors[theme].TEXT,
      width: '90%',
      textAlign: 'center',
    },
    descriptionStyle: {
      fontFamily: Fonts.Medium,
      fontSize: moderateScale(15),
      alignSelf: 'center',
      color: Colors[theme].TEXT,
      width: '50%',
      textAlign: 'center',
    },
    footercomponentStyles: {
      backgroundColor: Colors[theme].BACKGROUND,
      height: moderateScale(160),
      width: '100%',
      borderRadius: moderateScale(18),
      overflow: 'hidden',
      borderWidth: moderateScale(1),
      borderCurve: 'circular',
      borderColor: Colors[theme].GREY,
      elevation: 0.6,
      shadowColor: Colors[theme].TEXT,
      marginVertical: moderateScale(10),
    },
    newNameAddStyles: {
      backgroundColor: '#ade3f0',
      height: '35%',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    iconStyles: {
      backgroundColor: '#039dfc',
      width: 30,
      height: 30,
      borderRadius: moderateScale(15),
      alignItems: 'center',
      justifyContent: 'center',
    },
    newNameText: {
      fontSize: moderateScale(16),
      color: Colors[theme].SECONDARY_BLACK,
      fontFamily: Fonts.Medium,
      paddingHorizontal: moderateScale(12),
    },
    sheetContainer: {
      width: '93%',
      gap: moderateScale(100),
      paddingBottom: moderateScale(15),
    },
    imageContainer: {
      width: '100%',
      height: moderateScale(245),
      backgroundColor: Colors[theme].BORDER,
      justifyContent: 'center',
      alignItems: 'center',
      borderBottomWidth: 0.6,
      borderColor: Colors[theme].BORDER,
    },
    contentContainer: {
      flex: 1,
    },
  });
