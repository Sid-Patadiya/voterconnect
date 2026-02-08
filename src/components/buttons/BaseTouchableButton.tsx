import { TouchableOpacity, TouchableOpacityProps } from 'react-native'
import React, { memo } from 'react';

const BaseTouchableButton: React.FC<TouchableOpacityProps> = ({ children, style, onPress, disabled = false, activeOpacity = 0.65 }: TouchableOpacityProps) => {
    return (
        <TouchableOpacity
            activeOpacity={activeOpacity}
            accessibilityRole={'button'}
            accessible={true}
            style={style}
            disabled={disabled}
            onPress={onPress}
        >
            {children}
        </TouchableOpacity>
    )
}

export default memo(BaseTouchableButton);