const { canAssertMedia, readMediaState, saveMediaGroupScreenshots } = require('./test-utils.js')
const platformInfo = (process.env.uniTestPlatformInfo || '').toLowerCase()
const componentId = 'pointer-hover-component'
const conditionIds = [
	'pointer-none', 'pointer-coarse', 'pointer-fine', 'hover-none', 'hover-hover',
	'any-pointer-none', 'any-pointer-coarse', 'any-pointer-fine', 'any-hover-none', 'any-hover-hover',
	'pointer-boolean', 'hover-boolean', 'any-pointer-boolean', 'any-hover-boolean', 'not-fine', 'mixed-pointer',
]
const groupConditionIds = {
	primary: conditionIds.slice(0, 5),
	any: conditionIds.slice(5, 10),
	combination: conditionIds.slice(10)
}

jest.setTimeout(120000)

describe('css-media-pointer-hover', () => {
	if (platformInfo.startsWith('mp-') && !platformInfo.startsWith('mp-weixin')) {
		it.skip('当前小程序尚未开放输入设备示例', () => {})
		return
	}

	it('按分组验证输入设备条件并保存单组截图', async () => {
		const groups = ['primary', 'any', 'combination']
		for (const group of groups) {
			const page = await program.reLaunch('/pages/CSS/media-query/pointer-hover?group=' + group)
			await page.waitFor('#group-' + group)
			if (canAssertMedia) {
				let state
				await page.waitFor(async () => {
					state = await readMediaState(page, groupConditionIds[group], componentId)
					const pointerIds = group === 'any'
						? ['any-pointer-none', 'any-pointer-coarse', 'any-pointer-fine']
						: ['pointer-none', 'pointer-coarse', 'pointer-fine']
					const hoverIds = group === 'any'
						? ['any-hover-none', 'any-hover-hover']
						: ['hover-none', 'hover-hover']
					return state != null && (group === 'combination' ||
						pointerIds.filter(id => state[id]).length === 1 &&
						hoverIds.filter(id => state[id]).length === 1)
				}, 5000)
				if (group === 'combination') {
					for (const id of groupConditionIds.combination) {
						expect(typeof state[id]).toBe('boolean')
					}
				}
			}
			await saveMediaGroupScreenshots(page, 'pointer-hover', [group], componentId)
		}
	})
})
