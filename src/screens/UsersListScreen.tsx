import { Alert, FlatList, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import React, { useCallback, useContext, useEffect, useRef, useState } from 'react'
import { RootStackScreenProps } from '@utils/navigation'
import { useTranslation } from 'react-i18next';
import { ThemeContext } from '@context/ThemeContext';
import { useStore } from '@store/store';
import { Colors, Fonts, moderateScale } from '@utils/theme';
import BaseLayout from '@components/containers/BaseLayout';
import EmptyListContainer from '@components/containers/EmptyListContainer';
import { changeUserRoleApi, deleteUserApi, getAllUsersApi } from '@services/apis';
import { generateImageURL, Logger } from '@services/index';
import FastImage from 'react-native-fast-image';
import { DummyProfileImage } from '@assets/images';
import ProfileLabelContainer from '@components/containers/ProfileLabelContainer';
import ActionSheet, { ActionSheetRef } from 'react-native-actions-sheet';
import ActionSheetButtonContainer from '@components/layout/ActionSheetButtonContainer';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { UserRoleType } from '@types';
import BaseButton from '@components/buttons/BaseButton';
import ScreenModalLoader from '@components/loaders/ScreenModalLoader';
import TabViewLazyLoader from '@components/loaders/TabViewLazyLoader';

const ROUTE_NAME = 'UsersListScreen';

const UsersListScreen: React.FC<RootStackScreenProps<'UsersListScreen'>> = () => {

    const { t } = useTranslation();
    const contextValue = useContext(ThemeContext);
    const styles = styling(contextValue?.currentAppTheme!);

    const actionSheetRef = useRef<ActionSheetRef>(null);

    const [users, setUsers] = useState<any[]>([]);
    const [selectedUser, setSelectedUser] = useState<any>(null);
    const [selectedNewRole, setSelectedNewRole] = useState<UserRoleType | 'NONE'>('NONE');
    const [screenStatus, setScreenStatus] = useState<'screen-loading' | 'loading' | 'error' | 'success' | 'nothing'>('nothing');
    const [userRoleModalVisiable, setUserRoleModalVisiable] = useState<boolean>(false);

    useEffect(() => {
        fetchUsers()
    }, []);

    const fetchUsers = async () => {
        try {
            setScreenStatus('loading');
            const results = (await getAllUsersApi()).data;
            setUsers(results);
            setScreenStatus('nothing');
        } catch (error) {
            setScreenStatus('error');
            Logger(`${ROUTE_NAME}-fetchUsers`, error, true);
        }
    };

    const handleUserDelete = () => {
        
        async function doDeleteUser(){
            try {
                setScreenStatus('screen-loading');
                (await deleteUserApi(selectedUser.id)).data;
                const filteredUsers = users.filter((ele) => ele.id !== selectedUser.id);
                setUsers(filteredUsers);
                setSelectedUser(null);
                setScreenStatus('nothing');
            } catch (error) {
                setScreenStatus('error');
                Logger(`${ROUTE_NAME}-fetchUsers`, error, true);
            }
        }

        Alert.alert(t('common:delete_user'), t('common:delete_user_warn').concat(selectedUser?.name || 'User').concat('?'), [
            {
              text: t('common:cancel'),
              onPress: () => null,
            },
            {
              text: t('common:delete'),
              onPress: () => doDeleteUser(),
            },
          ]);
    }

    const handleChangeRole = async () => {
        try {
            setScreenStatus('screen-loading');
            const result = await changeUserRoleApi(selectedUser.id, { role : selectedNewRole })
            console.log("result",result)

            const itemIndex = users.findIndex((ele) => ele.id === selectedUser.id);
            if (itemIndex > 0) {
                users[itemIndex].role = selectedNewRole;
                setUsers([...users]);
            }
            setSelectedUser(null);
            setSelectedNewRole('NONE')
            setScreenStatus('nothing');
        } catch (error) {
            setScreenStatus('error');
            Logger(`${ROUTE_NAME}-handleChangeRole`, error, true);
        }
    }

    const toggleActionSheet = () =>
        actionSheetRef.current?.isOpen()
            ? actionSheetRef.current?.hide()
            : actionSheetRef.current?.show();

    const ProfileComponent = useCallback(({ item }: { item: any }) => {
        return (
            <TouchableOpacity
                style={styles.listContainer}
                activeOpacity={0.8}
                onPress={() => {
                    setSelectedUser(item);
                    setSelectedNewRole(item?.role);
                    actionSheetRef.current?.show();
                }}
            >
                <View style={{ flex: 0.22, alignItems: 'center', justifyContent: 'center' }}>
                    <View style={styles.imageContainer}>
                        <FastImage
                            source={{
                                uri: generateImageURL(item?.profile) || DummyProfileImage.uri,
                                priority: FastImage.priority.high
                            }}
                            style={{
                                width: '100%',
                                height: '100%',
                            }}
                        />
                    </View>
                </View>
                <View style={{ flex: 0.78, justifyContent: 'center', alignItems: 'flex-start', gap: moderateScale(5) }}>
                    <Text numberOfLines={1} style={styles.labelStyle}>{item?.name}</Text>
                    <ProfileLabelContainer label={item?.role} containerStyle={styles.roleContainerStyle} textStyle={styles.roleTextStyle} />
                </View>
            </TouchableOpacity>
        )
    }, [users])

    const RoleContainer = useCallback(({ role }: { role: UserRoleType }) => {
        return (
            <TouchableOpacity
                activeOpacity={0.6}
                style={styles.roleInnerContainer}
                onPress={() => setSelectedNewRole(role)}
            >
                <ProfileLabelContainer label={role} containerStyle={styles.roleContainerStyle} textStyle={styles.roleTextStyle} />
                <Ionicons name={selectedNewRole == role ? 'radio-button-on' : 'radio-button-off'} color={Colors[contextValue?.currentAppTheme!].PRIMARY_COLOR} size={moderateScale(20)} />
            </TouchableOpacity>
        )
    }, [selectedNewRole, contextValue?.currentAppTheme])

    if(screenStatus === 'loading'){
        return (
            <BaseLayout>
              <TabViewLazyLoader/>
            </BaseLayout>
        )
    }

    return (
        <BaseLayout>
            <FlatList
                data={users}
                keyExtractor={(_, index) => index.toString()}
                overScrollMode={'never'}
                refreshing={false}
                onRefresh={() => fetchUsers()}
                contentContainerStyle={{ flexGrow: 1, paddingVertical: moderateScale(10), paddingHorizontal: moderateScale(20) }}
                ListEmptyComponent={() => <EmptyListContainer />}
                ItemSeparatorComponent={() => (
                    <View style={{ margin: moderateScale(8) }} />
                )}
                renderItem={({ item, index }) => (
                    <ProfileComponent
                        item={item}
                        key={`${index}-${item}`}
                    />
                )}
            />

            <ScreenModalLoader isVisiable={screenStatus === 'screen-loading'} />

            <Modal
                visible={userRoleModalVisiable}
                transparent={true}
                animationType={'fade'}
                onRequestClose={() => {
                    if (userRoleModalVisiable && screenStatus === 'screen-loading') return;
                    setUserRoleModalVisiable(false)
                }}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalBoxContainer}>
                        <View style={{ gap: moderateScale(10) }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: moderateScale(5) }}>
                                <Text style={styles.titleStyle}>{t('common:user_name')} : </Text>
                                <Text style={styles.titleStyle}>{selectedUser?.name}</Text>
                            </View>
                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start', gap: moderateScale(5) }}>
                                <Text style={[styles.titleStyle]}>{t('common:user_role')} : </Text>
                                <ProfileLabelContainer label={selectedUser?.role} containerStyle={styles.roleContainerStyle} textStyle={styles.roleTextStyle} />
                            </View>
                        </View>
                        <View style={{ gap: moderateScale(15) }}>
                            <Text style={[styles.titleStyle, { fontFamily: Fonts.SemiBold }]}>{t('common:choose_new_role')} : </Text>

                            <View style={styles.rolesContainer}>
                                <RoleContainer role={'SUPERADMIN'} />
                                <RoleContainer role={'ADMIN'} />
                                <RoleContainer role={'VOLENTIER'} />
                                <RoleContainer role={'SUPPORTER'} />
                            </View>

                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                                <BaseButton
                                    label={t('common:change_role')}
                                    style={{ backgroundColor: Colors.light.SECONDARY_COLOR, width: '48%', height: moderateScale(40) }}
                                    externalLabelStyle={{ color: Colors.dark.WHITE, fontSize : moderateScale(15) }}
                                    onPress={() => {
                                        setUserRoleModalVisiable(false)
                                        setTimeout(() => {
                                            handleChangeRole()
                                        }, 800);
                                    }}
                                    isLoading={userRoleModalVisiable && screenStatus === 'screen-loading'}
                                    disabled={userRoleModalVisiable && screenStatus === 'screen-loading'}
                                />

                                <BaseButton
                                    label={t('common:cancel')}
                                    style={{ backgroundColor: Colors[contextValue?.currentAppTheme!].BACKGROUND, width: '48%', height: moderateScale(40), borderWidth : moderateScale(1), borderColor: Colors[contextValue?.currentAppTheme!].BORDER}}
                                    externalLabelStyle={{ color: Colors[contextValue?.currentAppTheme!].TEXT, fontSize : moderateScale(15) }}
                                    onPress={() => {
                                        setUserRoleModalVisiable(false)
                                        setSelectedNewRole('NONE')
                                        setSelectedUser(null)
                                    }}
                                    isLoading={userRoleModalVisiable && screenStatus === 'screen-loading'}
                                    disabled={userRoleModalVisiable && screenStatus === 'screen-loading'}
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
                                handleUserDelete();
                            }, 1000)
                        }}
                        onClickEdit={() => {
                            toggleActionSheet();
                            setTimeout(() => {
                                setUserRoleModalVisiable(true);
                            }, 1000)
                        }}
                        onClickCancel={() => {
                            setSelectedUser(null);
                            toggleActionSheet();
                        }}
                        title={t('common:options')}
                        positiveLabel={t('common:change_role')}
                        negativeLabel={t('common:delete')}
                    />
                </View>
            </ActionSheet>
        </BaseLayout>
    )
}

export default UsersListScreen

const styling = (theme: 'dark' | 'light') =>
    StyleSheet.create({
        listContainer: {
            backgroundColor: Colors[theme].BACKGROUND,
            height: 80,
            borderWidth: moderateScale(1.5),
            borderColor: Colors[theme].BORDER,
            borderRadius: moderateScale(10),
            flexDirection: 'row',
            alignItems: 'stretch',
            overflow: 'hidden'
        },
        imageContainer: {
            width: moderateScale(58),
            height: undefined,
            aspectRatio: 1,
            borderRadius: moderateScale(30),
            overflow: 'hidden'
        },
        labelStyle: {
            fontFamily: Fonts.SemiBold,
            fontSize: moderateScale(18),
            color: Colors[theme].TEXT,
            textAlign: 'left',
            textTransform: 'capitalize'
        },
        roleTextStyle: {
            fontSize: moderateScale(12.5),
        },
        roleContainerStyle: {
            width: undefined,
            height: moderateScale(25),
        },
        sheetContainer: {
            width: '100%',
            gap: moderateScale(10),
            paddingBottom: moderateScale(25),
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
            borderWidth : moderateScale(1),
            borderColor : Colors[theme].BORDER
        },
        titleStyle: {
            fontFamily: Fonts.Medium,
            fontSize: moderateScale(15),
            textTransform: 'capitalize',
            color: Colors[theme].TEXT
        },
        rolesContainer: {
            flexDirection: 'row',
            alignItems: 'flex-start',
            justifyContent: 'flex-start',
            gap: moderateScale(8),
            flexWrap: 'wrap'
        },
        roleInnerContainer: {
            width: '48%',
            padding: moderateScale(10),
            alignItems: 'center',
            justifyContent: 'space-between',
            borderWidth: moderateScale(1),
            flexDirection: 'row',
            borderRadius: moderateScale(5),
            borderColor : Colors[theme].BORDER
        }
    }
    );
