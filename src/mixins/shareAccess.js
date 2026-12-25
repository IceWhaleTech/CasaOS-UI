import escape             from 'lodash/escape';
import events             from '@/events/events';
import SharePasswordModal from '@/components/filebrowser/shared/SharePasswordModal.vue';

// Lets a component protect shared folders with the shared folder password.
export default {
	methods: {
		// Opens a share to everyone on the network, or asks for the password.
		async setShareProtected(item, isProtected) {
			try {
				if (isProtected) {
					const {username, configured} = await this.getSharePasswordStatus()
					if (!configured) {
						this.openSharePasswordModal(username, () => this.updateShareAccess(item, false))
						return
					}
				}
				await this.updateShareAccess(item, !isProtected)
			} catch (error) {
				this.showShareError(error)
			}
		},

		async changeSharePassword() {
			try {
				const {username} = await this.getSharePasswordStatus()
				this.openSharePasswordModal(username, () => {
					this.$buefy.toast.open({
						message: this.$t('Password saved.'),
						type: 'is-success'
					})
				})
			} catch (error) {
				this.showShareError(error)
			}
		},

		async getSharePasswordStatus() {
			const res = await this.$api.samba.getSharePassword()
			return res.data.data
		},

		async updateShareAccess(item, anonymous) {
			try {
				await this.$api.samba.updateShare(item.id, {anonymous})
				this.$EventBus.$emit(events.SHARE_ACCESS_CHANGED)
				this.$buefy.toast.open({
					message: anonymous ? this.$t('This folder no longer requires a password.') : this.$t('This folder now requires a password.'),
					type: 'is-success'
				})
			} catch (error) {
				this.showShareError(error)
			}
		},

		openSharePasswordModal(username, onSaved) {
			this.$buefy.modal.open({
				parent: this,
				component: SharePasswordModal,
				hasModalCard: true,
				customClass: 'file-modal',
				trapFocus: true,
				canCancel: [''],
				scroll: 'keep',
				animation: 'zoom-in',
				props: {username},
				events: {saved: onSaved},
			})
		},

		showShareError(error) {
			const {success, message, data} = error.response?.data || {}
			const conflicts = {
				70003: 'This folder is inside {path}, which is shared without a password. Protect or stop sharing that folder first.',
				70004: 'This folder contains {path}, which requires a password. Remove its password or stop sharing it first.',
			}
			this.$buefy.toast.open({
				duration: conflicts[success] ? 6000 : 2000,
				message: conflicts[success] ? this.$t(conflicts[success], {path: escape(data)}) : message || error.message,
				type: 'is-danger'
			})
		},
	},
}
