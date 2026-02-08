import { Platform } from "react-native";
import { PERMISSIONS, requestMultiple, checkMultiple } from "react-native-permissions";
import { AsyncStorageSetItem } from "./async";
import { INTIAL_ASKED_PERMISSION } from "@utils/constants";

export const checkMediaPermissions = async (): Promise<boolean> => {
    try {
        const permissions = Platform.select({
            android: [PERMISSIONS.ANDROID.READ_MEDIA_IMAGES, PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE],
            ios: [PERMISSIONS.IOS.PHOTO_LIBRARY],
            default: []
        })

        const permissionResult = await checkMultiple(permissions);

        return Platform.select({
            android: permissionResult["android.permission.READ_EXTERNAL_STORAGE"] === 'granted' || permissionResult["android.permission.READ_MEDIA_IMAGES"] === 'granted',
            ios: permissionResult["ios.permission.PHOTO_LIBRARY"] === 'granted',
            default: false
        })
    } catch (err) {
        console.log(err);
        return false;
    }
}

export const requestMediaPermissions = async (): Promise<boolean> => {

    const permissions = Platform.select({
        android: [PERMISSIONS.ANDROID.READ_MEDIA_IMAGES, PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE],
        ios: [PERMISSIONS.IOS.PHOTO_LIBRARY],
        default: []
    })

    const permissionResult = await requestMultiple(permissions);

    await AsyncStorageSetItem(INTIAL_ASKED_PERMISSION,'true');

    return Platform.select({
        android: permissionResult["android.permission.READ_EXTERNAL_STORAGE"] === 'granted' || permissionResult["android.permission.READ_MEDIA_IMAGES"] === 'granted',
        ios: permissionResult["ios.permission.PHOTO_LIBRARY"] === 'granted',
        default: false
    })
}

export const requestLocationPermissions = async (): Promise<boolean> => {

    const permissions = Platform.select({
        android: [PERMISSIONS.ANDROID.ACCESS_COARSE_LOCATION, PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION],
        ios: [PERMISSIONS.IOS.LOCATION_WHEN_IN_USE],
        default: []
    })

    const permissionResult = await requestMultiple(permissions);

    return Platform.select({
        android: permissionResult["android.permission.ACCESS_COARSE_LOCATION"] === 'granted' || permissionResult["android.permission.ACCESS_FINE_LOCATION"] === 'granted',
        ios: permissionResult["ios.permission.LOCATION_WHEN_IN_USE"] === 'granted',
        default: false
    })
}