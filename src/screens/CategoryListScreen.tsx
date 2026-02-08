import { FlatList, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useContext, useEffect, useRef, useState } from 'react'
import { RootStackScreenProps } from '@utils/navigation'
import BaseLayout from '@components/containers/BaseLayout'
import ActionSheet, { ActionSheetRef } from 'react-native-actions-sheet'
import { Colors, Fonts, moderateScale } from '@utils/theme'
import ActionSheetButtonContainer from '@components/layout/ActionSheetButtonContainer'
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useTranslation } from 'react-i18next'
import { ThemeContext } from '@context/ThemeContext'
import { Logger } from '@services/index'
import TabViewLazyLoader from '@components/loaders/TabViewLazyLoader'
import EmptyListContainer from '@components/containers/EmptyListContainer'
import { fetchQNACategories } from '@services/apis'
import { createNewCategoryApi, deleteCategoryByID, updateCategoryByID } from '@services/apis/category'
import ScreenModalLoader from '@components/loaders/ScreenModalLoader'
import BaseButton from '@components/buttons/BaseButton'
import BaseTextInput from '@components/others/BaseTextInput'

const ROUTE_NAME = 'CategoryListScreen';

const CategoryListScreen: React.FC<RootStackScreenProps<'CategoryListScreen'>> = () => {

    const { t } = useTranslation();
    const contextValue = useContext(ThemeContext);
    const currentTheme = contextValue?.currentAppTheme!;

    const styles = styling(currentTheme);

    const actionSheetRef = useRef<ActionSheetRef>(null);

    const [categories, setCategories] = useState<any[]>([]);
    const [selectedCategory, setSelectedCategory] = useState<any>(null);
    const [categoryName, setCategoryName] = useState<string>('');
    const [screenStatus, setScreenStatus] = useState<'screen-loading' | 'loading' | 'error' | 'success' | 'nothing'>('nothing');
    const [isModalVisiable, setIsModalVisiable] = useState<boolean>(false);

    useEffect(() => {
        fetchCategories()
    }, []);

    const toggleActionSheet = () =>
        actionSheetRef.current?.isOpen()
            ? actionSheetRef.current?.hide()
            : actionSheetRef.current?.show();

    const fetchCategories = async () => {
        try {
            setScreenStatus('loading');
            const results = (await fetchQNACategories()).data;
            setCategories(results);
            setScreenStatus('nothing');
        } catch (error) {
            setScreenStatus('error');
            Logger(`${ROUTE_NAME}-fetchUsers`, error, true);
        }
    };

    const handleDeleteCategory = async (callback: any) => {
        try {
            setScreenStatus('screen-loading');
            (await deleteCategoryByID(selectedCategory?.id)).data;
            const filteredUsers = categories.filter((ele) => ele.id !== selectedCategory.id);
            setCategories(filteredUsers);
            callback && callback();
            setScreenStatus('nothing');
        } catch (error) {
            setScreenStatus('error');
            Logger(`${ROUTE_NAME}-fetchUsers`, error, true);
        }
    }


    const handleUpdateCategory = async () => {
        try {
            setScreenStatus('screen-loading');
            (await updateCategoryByID(selectedCategory?.id, { name: categoryName })).data;
            const eleIndex = categories.findIndex((ele) => ele.id == selectedCategory.id);
            if(eleIndex > 0){
                categories[eleIndex].name = categoryName;
                setCategories([...categories]);
            }
            setScreenStatus('nothing');
            setSelectedCategory(null)
        } catch (error) {
            setScreenStatus('error');
            Logger(`${ROUTE_NAME}-fetchUsers`, error, true);
        }
    }

    const handleAddCategory = async () => {
        try {
            setScreenStatus('screen-loading');
            (await createNewCategoryApi({ name: categoryName })).data;
            fetchCategories();
        } catch (error) {
            setScreenStatus('error');
            Logger(`${ROUTE_NAME}-fetchUsers`, error, true);
        }
    }

    if (screenStatus === 'loading' && categories.length === 0) {
        return (
            <BaseLayout>
                <TabViewLazyLoader />
            </BaseLayout>
        )
    }

    return (
        <BaseLayout>
            <View style={styles.buttonContainer}>
                <BaseButton
                    label={t('common:add_new_category')}
                    onPress={() => {
                        setCategoryName('');
                        setIsModalVisiable(true)
                    }}
                    style={styles.askQuestionButtonStyle}
                    externalLabelStyle={{
                        color: Colors.light.WHITE
                    }}
                />
            </View>
            <FlatList
                data={categories}
                keyExtractor={(_, index) => index.toString()}
                overScrollMode={'never'}
                refreshing={false}
                onRefresh={() => fetchCategories()}
                contentContainerStyle={{ flexGrow: 1, paddingVertical: moderateScale(10), paddingHorizontal: moderateScale(20) }}
                ListEmptyComponent={() => <EmptyListContainer />}
                ItemSeparatorComponent={() => (
                    <View style={{ margin: moderateScale(8) }} />
                )}
                renderItem={({ item, index }) => (
                    <TouchableOpacity
                        style={styles.listContainer}
                        activeOpacity={0.7}
                        onPress={() => {
                            setSelectedCategory(item);
                            setCategoryName(item?.name || '')
                            actionSheetRef.current?.show();
                        }}
                    >
                        <Text style={styles.labelStyle}>{item?.name}</Text>
                    </TouchableOpacity>
                )}
            />


            <ScreenModalLoader isVisiable={screenStatus === 'screen-loading'} />

            <Modal
                visible={isModalVisiable}
                transparent={true}
                animationType={'fade'}
                onRequestClose={() => {
                    if (isModalVisiable && screenStatus === 'screen-loading') return;
                    setIsModalVisiable(false)
                }}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalBoxContainer}>
                        <View style={{ gap: moderateScale(15) }}>

                            <View>
                                <BaseTextInput
                                    value={categoryName}
                                    onChangeText={setCategoryName}
                                    placeholder={t(`placeholders:enter_category_name`)}
                                    style={{ borderWidth: 1, borderRadius: moderateScale(5) }}
                                    icon={() => {
                                        return (
                                            <MaterialIcons
                                                name="category"
                                                size={moderateScale(22)}
                                                color={Colors[currentTheme].TEXT}
                                            />
                                        );
                                    }}
                                />
                            </View>

                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                                <BaseButton
                                    label={ selectedCategory ? t('common:update') : t('common:add')}
                                    style={{ backgroundColor: Colors.light.SECONDARY_COLOR, width: '48%', height: moderateScale(40), opacity : categoryName.length == 0 ? 0.6 : 1 }}
                                    externalLabelStyle={{ color: Colors.dark.WHITE, fontSize: moderateScale(15) }}
                                    onPress={() => {
                                        setIsModalVisiable(false)
                                        setTimeout(() => {
                                            selectedCategory ? handleUpdateCategory() : handleAddCategory()
                                        }, 800);
                                    }}
                                    isLoading={isModalVisiable && screenStatus === 'screen-loading'}
                                    disabled={(isModalVisiable && screenStatus === 'screen-loading') || categoryName.length == 0}
                                />

                                <BaseButton
                                    label={t('common:cancel')}
                                    style={{ backgroundColor: Colors[currentTheme].BACKGROUND, width: '48%', height: moderateScale(40), borderWidth: moderateScale(1), borderColor: Colors[currentTheme].BORDER }}
                                    externalLabelStyle={{ color: Colors[currentTheme].TEXT, fontSize: moderateScale(15) }}
                                    onPress={() => {
                                        setIsModalVisiable(false)
                                        setSelectedCategory(null)
                                    }}
                                    isLoading={isModalVisiable && screenStatus === 'screen-loading'}
                                    disabled={isModalVisiable && screenStatus === 'screen-loading'}
                                />
                            </View>

                        </View>
                    </View>
                </View>
            </Modal>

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
                                handleDeleteCategory(() => { setSelectedCategory(null) });
                            }, 1000)
                        }}
                        onClickEdit={() => {
                            toggleActionSheet();
                            setTimeout(() => {
                                setIsModalVisiable(true);
                            }, 1000)
                        }}
                        onClickCancel={() => {
                            setSelectedCategory(null);
                            toggleActionSheet();
                        }}
                        title={t('common:options')}
                        positiveLabel={t('common:edit')}
                        negativeLabel={t('common:delete')}
                    />
                </View>
            </ActionSheet>
        </BaseLayout>
    )
}

export default CategoryListScreen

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
        askQuestionButtonStyle : {
            backgroundColor: Colors[theme].PRIMARY_COLOR,
            height: moderateScale(52),
            borderRadius: moderateScale(10),
            borderWidth: StyleSheet.hairlineWidth + 0.2,
            borderColor: Colors[theme].BORDER,
        },
        buttonContainer : {
            padding : moderateScale(10),
            borderBottomWidth: 1,
            borderColor: Colors[theme].BORDER,
        }
    }
    );
