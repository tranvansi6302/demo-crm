import http from '~/config/axios.config'
import type { WebLocationResType, WebLocalWardResType } from './web-location.type'

export const webLocationApi = {
    getAll: () => http.get<WebLocationResType[]>('/define/WebLocal').then((res) => res.data),
    getWards: (wardPid: number) =>
        http.get<WebLocalWardResType[]>('/define/WebLocalWardV2', { params: { wardPid } }).then((res) => res.data)
}
