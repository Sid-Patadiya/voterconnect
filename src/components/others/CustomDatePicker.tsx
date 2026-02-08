import React, { memo } from 'react'
import DatePicker,{ DatePickerProps } from 'react-native-date-picker';

const CustomDatePicker : React.FC<DatePickerProps> = (props) => {
  return (
    <DatePicker
        {...props}
        modal
      />
  )
}

export default memo(CustomDatePicker);