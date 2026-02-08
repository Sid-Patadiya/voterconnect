import AsyncStorage from "@react-native-async-storage/async-storage"

export const AsyncStorageGetItem = async (KEY : string) : Promise<any | string | null> => await AsyncStorage.getItem(KEY).then((ele) => JSON.parse(ele!));

export const AsyncStorageSetItem = async (KEY : string, VALUE : undefined | any) : Promise<void> => await AsyncStorage.setItem(KEY,JSON.stringify(VALUE));

export const AsyncStorageRemoveItem = async (KEY : string) : Promise<void> => await AsyncStorage.removeItem(KEY);

export const AsyncStorageClear = async () : Promise<void> => await AsyncStorage.clear();