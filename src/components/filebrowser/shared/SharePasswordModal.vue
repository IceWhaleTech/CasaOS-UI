<template>
	<div class="modal-card">
		<!-- Modal-Card Header Start -->
		<header class="modal-card-head">
			<div class="is-flex-grow-1">
				<h3 class="title is-3">{{ $t('Shared folder password') }}</h3>
			</div>
			<div>
				<button class="delete" type="button" @click="$emit('close')"/>
			</div>
		</header>
		<!-- Modal-Card Header End -->
		<!-- Modal-Card Body Start -->
		<section class="modal-card-body">
			<div class="is-size-14px mt-5 mb-5">
				{{ $t('All protected folders use the username {username} and this password.', {username}) }}
			</div>
			<b-field :label="$t('New password')" :message="error" :type="error ? 'is-danger' : ''" class="mb-4">
				<b-input v-model="password" autocomplete="new-password" password-reveal type="password"
						 @keyup.enter.native="save"></b-input>
			</b-field>
			<b-field :label="$t('Confirm the new password again')" class="mb-5">
				<b-input v-model="confirmation" autocomplete="new-password" password-reveal type="password"
						 @keyup.enter.native="save"></b-input>
			</b-field>
		</section>
		<!-- Modal-Card Body End -->
		<!-- Modal-Card Footer Start-->
		<footer class="modal-card-foot is-flex is-align-items-center">
			<div class="is-flex-grow-1"></div>
			<div>
				<b-button :label="$t('Submit')" :loading="isSaving" rounded type="is-primary" @click="save"/>
			</div>
		</footer>
		<!-- Modal-Card Footer End-->
	</div>
</template>

<script>
export default {
	props: {
		username: {
			type: String,
			required: true
		},
	},
	data() {
		return {
			password: '',
			confirmation: '',
			error: '',
			isSaving: false,
		}
	},
	methods: {
		async save() {
			if (this.isSaving) {
				return
			}
			if (this.password.length < 8) {
				this.error = this.$t('Use at least 8 characters.')
				return
			}
			if (this.password !== this.confirmation) {
				this.error = this.$t('The passwords do not match.')
				return
			}
			this.error = ''
			this.isSaving = true
			try {
				await this.$api.samba.setSharePassword(this.password)
				this.$emit('saved')
				this.$emit('close')
			} catch (error) {
				this.error = error.response?.data?.message || error.message
			} finally {
				this.isSaving = false
			}
		},
	},
}
</script>

<style lang="scss" scoped>
.modal-card {
	max-width: 30rem;
}
</style>
