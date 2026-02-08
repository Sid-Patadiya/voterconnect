import React, {ReactNode} from 'react';
import {StyleProp, TextStyle, ViewStyle} from 'react-native';
import {MessageOptions} from 'react-native-flash-message';

export type ILoadingType = 'screen-loading' | 'loading' | 'error' | 'success' | 'nothing';

export type UserRoleType =
  | 'SUPERADMIN'
  | 'ADMIN'
  | 'SUPPORTER'
  | 'VOLENTIER'
  | 'GUEST';

export type FocusedRouteType =
  | 'ProfileScreen'
  | 'NewsScreen'
  | 'StancesScreen'
  | 'PaymentScreen'
  | 'ChatScreen'
  | null;

export type ImageResponseType = {
  type: string;
  name: string;
  uri: string;
  isUrl?: boolean;
  id?: number;
};

export interface BaseButtonProps {
  label: string;
  onPress?: () => void;
  containerStyle?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
}

export interface ToastMessage extends MessageOptions {
  isPositive?: boolean;
}

export interface EventItemType {
  id?: number;
  eventId?: number | undefined;
  name: string;
  thumbnail?: string | ImageResponseType;
  date: Date;
  starttime: Date;
  endtime: Date;
  color: string;
  location : string;
  description: string;
  userId?: number;
}

export interface StanceItemType {
  id?: number;
  name: string;
  type?: string;
  link?: string;
  thumbnail?: string | ImageResponseType;
  description: string;
  userId?: number;
}

export interface NewsItemType {
  id?: number;
  userId?: number;
  link?: string | null;
  thumbnail?: string | ImageResponseType;
  name: string;
  description: string;
  quick_description?: string;
}

export interface EndorsementsItemType {
  id?: number;
  name: string;
  position: string;
  thumbnail?: string;
  description: string;
  createdAt?: string;
}

export interface JerrodDetailsType {
  about: string;
  background: string;
  editable?: boolean;
  name: string;
  profile: string;
  social: {
    facebook: string;
    instagram: string;
    twitter: string;
  };
}

export interface UserDetailsType {
  id: number;
  name: string | null;
  email: string | null;
  password: string | null;
  role: UserRoleType;
  about: string | null;
  background: null;
  facebookLink: string | null;
  instagramLink: string | null;
  twitterLink: string | null;
  profile: string | null;
  token: string | null;
}

export interface NotificationItemType {
  id?: number;
  title: string;
  description: string;
  thumbnail: string | null;
  userId?: number;
  type: 'QNA' | 'rolechange' | 'COMMON' | 'ROLE_CHANGE';
  isRead?: '0' | '1' | null;
}

export interface CategoryItemType {
  id?: number;
  name: string;
  userId?: number;
}

export interface ChatMessageItemType {
  createdAt?: Date | string;
  category?: {
    name: string;
  };
  categoryId?: number;
  profile?: string;
  author?: string;
  isAdmin?: boolean;
  message?: string;
  name?: string;
  id?: number;
}
