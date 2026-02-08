import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import React, { memo, useContext, useEffect, useState } from 'react';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import BaseTouchableButton from '@components/buttons/BaseTouchableButton';
import { Colors, moderateScale, Fonts } from '@utils/theme';
import { ThemeContext } from '@context/ThemeContext';
import { CategoryItemType } from '@types';
import { fetchQNACategories } from '@services/apis/chat';
import { Logger } from '@services/index';

interface QuestionCategoryContainerProps {
  selectedCategory: CategoryItemType | null;
  onChangeCategory: (e: CategoryItemType | null) => void;
  translator: any;
}

const QuestionCategoryContainer: React.FC<QuestionCategoryContainerProps> = ({
  selectedCategory,
  onChangeCategory,
  translator
}) => {
  const contextValue = useContext(ThemeContext);
  const [loading, setLoading] = useState<boolean>(false);
  const [categories, setCategories] = useState<CategoryItemType[]>([]);
  const [modalVisiable, setModalVisible] = useState<boolean>(false);

  const styles = styling(contextValue?.currentAppTheme!);

  useEffect(() => {
    modalVisiable && handleFetchCategories();
  }, [modalVisiable]);

  const handleFetchCategories = async () => {
    try {
      setLoading(true);
      const result = (await fetchQNACategories()).data;
      setCategories(result);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      Logger('QuestionCategoryContainer', error, true);
    }
  };

  const toggalModal = () => setModalVisible(!modalVisiable);

  const categoryContainer = ({
    item,
    index,
  }: {
    item: CategoryItemType;
    index: number;
  }) => {
    return (
      <BaseTouchableButton
        style={{ alignItems: 'center', justifyContent: 'center', }}
        onPress={() => {
          onChangeCategory(item);
          toggalModal();
        }}
      >
        <Text style={styles.listLabelStyle}>{item.name}</Text>
      </BaseTouchableButton>
    );
  };

  return (
    <BaseTouchableButton
      style={styles.filterOptionContainerStyle}
      disabled={loading}
      onPress={() => toggalModal()}>
      <>
        <Text style={styles.labelStyle}>{selectedCategory?.name || 'Select Category'}</Text>
        <MaterialCommunityIcons
          name="chevron-down-circle-outline"
          size={moderateScale(22)}
          color={Colors['light'].DARK_GREY_COLOR}
        />
      </>

      <Modal
        visible={modalVisiable}
        transparent={true}
        onRequestClose={() => toggalModal()}>
        <Pressable
          style={styles.modalContainer}
          onPress={() => setModalVisible(false)}
        >
          <Pressable style={styles.listContainerStyle}>
            <FlatList
              data={categories}
              keyExtractor={(_, index) => index.toString()}
              showsVerticalScrollIndicator={true}
              overScrollMode={'never'}
              contentContainerStyle={{ flexGrow: 1, gap: moderateScale(18) }}
              renderItem={categoryContainer}
              ListEmptyComponent={() => {

                if (loading) {
                  return (
                    <ActivityIndicator size={'small'} color={Colors.dark.PRIMARY_COLOR} />
                  )
                }

                return (
                  <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={styles.labelStyle}>{translator && translator('messages:categories_not_found')}</Text>
                  </View>
                )
              }}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </BaseTouchableButton>
  );
};

export default memo(QuestionCategoryContainer);

const styling = (theme: 'dark' | 'light') =>
  StyleSheet.create({
    filterOptionContainerStyle: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-evenly',
      height: moderateScale(40),
      width: '75%',
      backgroundColor: Colors[theme].BACKGROUND,
      borderRadius: moderateScale(4.5),
      elevation: 2,
      shadowColor: Colors[theme].TEXT,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: Colors[theme].GREY
    },
    labelStyle: {
      fontFamily: Fonts.SemiBold,
      fontSize: moderateScale(15),
      color: Colors[theme].TEXT,
      textTransform: 'capitalize',
    },
    modalContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(0,0,0,0.5)',
    },
    listContainerStyle: {
      backgroundColor: Colors[theme].BACKGROUND,
      maxHeight: moderateScale(360),
      width: '95%',
      paddingHorizontal: moderateScale(15),
      paddingVertical: moderateScale(20),
      borderRadius: moderateScale(12),
      borderWidth: 0.6,
      borderColor: Colors[theme].GREY
    },
    listLabelStyle: {
      fontFamily: Fonts.Bold,
      fontSize: moderateScale(16),
      color: Colors[theme].TEXT,
      textAlign: 'center',
      textTransform: 'capitalize',
    },
  });
