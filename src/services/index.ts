import { EventItemType, ToastMessage } from '@types';
import { Messages } from '@utils/message';
import { showMessage, Message } from 'react-native-flash-message';
import { Fonts, moderateScale, Colors } from '@utils/theme';
import { SERVER_URL, TOKEN } from '@utils/constants';
import { navigationRef } from '@utils/navigation';
import { AsyncStorageRemoveItem } from './async';
import { axiosInstance } from '@utils/api';

export const generateRandomColor = () => {
  var red = Math.floor(Math.random() * 215);
  var green = Math.floor(Math.random() * 215);
  var blue = Math.floor(Math.random() * 215);

  return `rgb(${red},${green},${blue})`;
};

export const triggerToastMessage = ({
  message,
  isPositive = true,
  type,
  description,
  duration,
  ...rest
}: ToastMessage): void => {
  showMessage({
    ...rest,
    autoHide: true,
    position: 'top',
    duration: duration || 3000,
    type: type ? type : isPositive ? 'success' : 'danger',
    message: message || Messages.SERVER,
    description: description,
    titleStyle: {
      fontFamily: Fonts.Bold,
      fontSize: moderateScale(14),
      color: Colors.light.WHITE,
    },
    textStyle: {
      fontFamily: Fonts.Bold,
      fontSize: moderateScale(15),
      color: Colors.light.WHITE,
    },
    icon: 'auto'
  });
};

export const Logger = (
  type: string,
  message: any,
  isError: boolean = false,
) => {
  !isError
    ? console.log(`[${type}]: ${message}`)
    : console.error(`[${type}]: ${message}`);
};

export const retriveVideoCode = (videoURL: string) => {
  //https://youtu.be/DD_mOlEsmaM?si=2YXNv4TZ8Mo88h9-
  //https://www.youtube.com/watch?v=DD_mOlEsmaM&ab_channel=Thugesh
  //https://youtube.com/shorts/ITe3pkYnTTk?si=hcRQS7-Hoejb3zxj

  if (videoURL === null || videoURL?.length < 26) return '';

  const regex =
    /^(?:(?:https?:)?\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;

  const match = videoURL.match(regex);

  return match ? match[1] : '';
};

export const createVideoThumbnailURL = (
  videoURL: string,
  quality:
    | 'default'
    | 'hqdefault'
    | 'mqdefault'
    | 'sddefault'
    | 'maxresdefault',
): string => {
  if (videoURL === null || videoURL?.length === 0) return '';

  return `https://img.youtube.com/vi/${retriveVideoCode(
    videoURL,
  )}/${quality}.jpg`;
};

export const generateImageURL = (imageUrl: string | null) => {
  if (imageUrl === null) return '';
  if (imageUrl.includes('uploads/images')) return SERVER_URL.concat(imageUrl);

  return imageUrl;
};

export const displayErrorMessage = (error: any) => {
  if (error?.response?.status === 500) {
    triggerToastMessage({
      message: 'Server issue - 500',
      description: 'Server issue',
      isPositive: false,
      type: 'danger',
      duration: 2500,
    });
    return;
  }

  if (error?.response?.status === 400 || error?.response?.status === 404) {
    const message = Object.values(error?.response?.data);

    if (message.length > 0) {
      triggerToastMessage({
        message: 'Error',
        description: `${message[0]}`,
        isPositive: false,
        type: 'danger',
        duration: 2500,
      });
    }

    return;
  }

  if (error?.response?.status === 401) {

    triggerToastMessage({
      message: 'Unauthenticated',
      description: 'Token expried',
      isPositive: false,
      type: 'danger',
      duration: 2500,
    });

    AsyncStorageRemoveItem(TOKEN);
    navigationRef.current?.reset({
      index: 0,
      routes: [
        {
          name: 'MaterialBottomNavigator',
          state: {
            index: 0,
            routes: [
              {
                name: 'ProfileScreen'
              }
            ]
          }
        }
      ]
    })

    return;
  }

  // triggerToastMessage({
  //   message: 'Something went wrong',
  //   isPositive: false,
  //   type: 'danger',
  //   duration: 2500,
  // });
};

export const validatePhoneNumber = (inputtxt: string) => {
  var phoneno = /^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/;

  return inputtxt.match(phoneno) ? true : false;
}

export const getEventDetails = (event: EventItemType | undefined) => {

  if(!event) return null

  const date = new Date(event?.date!)
  let startTime = new Date();
  let endTime = new Date();

  if((event?.starttime!) instanceof Date) startTime = new Date(event?.starttime);
  if((event?.endtime!) instanceof Date) endTime = new Date(event?.endtime);

  return {
    date,
    startTime,
    endTime
  }
}