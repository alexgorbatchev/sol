import {Assets} from 'assets'
import {AppText} from 'components/AppText'
import {observer} from 'mobx-react-lite'
import {Image, Linking, TouchableOpacity, View} from 'react-native'
import {useStore} from 'store'
import packageInfo from '../../../package.json'

export const About = observer(() => {
  const store = useStore()

  return (
    <View className="flex-1 justify-center items-center gap-2">
      <Image
        source={Assets.logoMinimal}
        style={{
          height: 200,
          width: 200,
        }}
      />
      <View className="gap-2 items-center">
        <AppText className="text-3xl">Sol</AppText>
        <AppText className="darker-text text-xxs">{packageInfo.version}</AppText>
        <View className="flex-row items-center gap-2">
          <AppText className="">by</AppText>
          <Image source={Assets.OSP} className="h-6 w-6 rounded-full" />
          <AppText className="">ospfranco</AppText>
        </View>
        <View className="flex-row gap-2 mt-8">
          <TouchableOpacity
            className="bg-accent-strong p-2 rounded justify-center items-center w-48"
            onPress={() => {
              Linking.openURL('https://x.com/ospfranco')
            }}>
            <AppText className="text-white">Follow Me</AppText>
          </TouchableOpacity>
          <TouchableOpacity
            className="bg-accent-strong p-2 rounded justify-center items-center w-48"
            onPress={() => {
              Linking.openURL('https://sol.ospfranco.com/')
            }}>
            <AppText className="text-white">Website</AppText>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  )
})
