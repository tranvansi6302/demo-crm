import React from 'react'
import MenuItem from './menu-item'
import type { MenuCatalogResType } from '../menu-catalog.type'

interface MenuListProps {
    menus: MenuCatalogResType[]
}

const MenuList: React.FC<MenuListProps> = ({ menus }) => {
    return (
        <div className=' bg-white rounded min-h-screen'>
            <div className='flex items-center justify-between bg-[#F9F9F9] border-t border-gray-200 border-b'>
                <p className='text-foreground h-10 px-2 text-left align-middle whitespace-nowrap flex items-center text-sm '>
                    Menu
                </p>
            </div>
            <div className=''>
                {menus.length === 0 ? (
                    <p className='p-4 text-center text-gray-500'>Không có dữ liệu menu nào để hiển thị.</p>
                ) : (
                    menus.map((menu) => <MenuItem parentPId={0} key={menu.id} menu={menu} level={0} />)
                )}
            </div>
        </div>
    )
}

export default MenuList
