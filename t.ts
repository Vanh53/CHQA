import { Injectable, Logger } from '@nestjs/common';
import { ChannelMessage, ChannelMessageContent, EButtonMessageStyle, EMessageComponentType, InteractiveBuilder } from 'mezon-sdk';
import { MessageButtonClicked } from 'mezon-sdk/dist/cjs/rtapi/realtime';
import { BotService } from 'src/bot/bot.service';
import { calculateUniqueId, InteractionFunction, parseUniqueId, type ButtonIdParts } from 'src/common/utils/mezon-sdk.utils';
import { randomEmbedColor } from 'src/common/utils/embed.utils';
import { PrismaService } from 'src/prisma/prisma.service';
import { CacheService } from 'src/services/cache/cache.service';
import { SttServiceClient } from 'src/stt/stt-service.service';

interface HashtagSummaryButtonExtra {
	isEphemeral: boolean;
	voiceChannelId?: string;
}

@Injectable()
export class MessageHashtagService {
	private readonly logger = new Logger(MessageHashtagService.name);
	private static readonly VOICE_CHANNEL_TYPE = 10;
	private static readonly KOMU_USERNAME = 'KOMU';
	private static readonly SUMMARY_CONFIRM_IMAGE_URL = 'https://cdn.mezon.ai/1783755414765047808/2074437519558053888.gif';

	constructor(
		private readonly botService: BotService,
		private readonly cacheService: CacheService,
		private readonly sttService: SttServiceClient,
		private readonly prisma: PrismaService
	) {}

	async processMessageHashtag(message: ChannelMessage): Promise<void> {
		if (this.isKomuDailyMeetingMessage(message)) {
			await this.processKomuDailyMeetingSummary(message);
			return;
		}

		// await this.processPublicMeetingSummary(message);
	}

	private async processPublicMeetingSummary(message: ChannelMessage): Promise<void> {
		const voiceChannelId = this.extractVoiceChannelIdFromHashtag(message);
		if (!voiceChannelId) {
			return;
		}

		const originMessageId = message.message_id || message.id;
		const ownerId = message.sender_id;
		if (!originMessageId || !ownerId) {
			this.logger.warn('Skipping public hashtag summary confirmation because message or sender id is missing.');
			return;
		}

		const voiceChannelName = this.getVoiceChannelName(voiceChannelId);
		const content = this.buildConfirmationContent(
			InteractionFunction.HashtagMeetingSummary,
			originMessageId,
			ownerId,
			voiceChannelId,
			`Chọn "Ok" và bật Agent để tạo tóm tắt cuộc hội thoại tại #${voiceChannelName}.`,
			false
		);

		await this.botService.sendChannelMessage({
			type: 'channel',
			reply_to_message_id: originMessageId,
			payload: {
				channel_id: message.channel_id,
				message: {
					type: 'optional',
					content
				}
			}
		});
	}

	private async processKomuDailyMeetingSummary(message: ChannelMessage): Promise<void> {
		const voiceChannelId = this.extractKomuMeetingChannelId(message);
		if (!voiceChannelId) {
			this.logger.warn('Meeting channel ID not found in KOMU message content.');
			return;
		}

		const originMessageId = message.message_id || message.id;
		if (!originMessageId) {
			this.logger.warn('Skipping KOMU daily summary confirmation because message id is missing.');
			return;
		}

		const pmUserId = await this.getProjectPmUserId(message.channel_id);
		if (!pmUserId) {
			this.logger.warn(`No PM configured for text channel ${message.channel_id}.`);
			return;
		}

		const voiceChannelName = this.getVoiceChannelName(voiceChannelId);
		const content = this.buildConfirmationContent(
			InteractionFunction.HashtagDailyMeetingSummary,
			originMessageId,
			pmUserId,
			voiceChannelId,
			`Bật Agent để tạo tóm tắt cuộc hội thoại tại #${voiceChannelName}.`,
			true
		);

		await this.botService.sendEphemeralMessage(message.channel_id, pmUserId, content, originMessageId);
		try {
			await this.sttService.insertDraftMeetingSummary(message.channel_id, voiceChannelId, originMessageId, new Date());
		} catch (error) {
			this.logger.error('Failed to create meeting summary draft from komu daily meeting.', error);
		}
	}

	async handleSummaryMeetingConfirmation(event: MessageButtonClicked): Promise<boolean> {
		console.log('event', event);
		let parsed: ButtonIdParts;
		try {
			parsed = parseUniqueId(event.button_id);
			console.log('parsed', parsed);
		} catch {
			return false;
		}

		if (
			parsed.interactionFunction !== InteractionFunction.HashtagMeetingSummary &&
			parsed.interactionFunction !== InteractionFunction.HashtagDailyMeetingSummary
		) {
			return false;
		}

		if (event.user_id !== parsed.userId) {
			return true;
		}

		const buttonExtra = this.parseHashtagButtonExtra(parsed.extra);
		const isEphemeral = buttonExtra?.isEphemeral ?? false;

		console.log('buttonExtra', buttonExtra);
		if (parsed.action === 'cancel') {
			await this.updateConfirmationMessage(event, 'Đã hủy yêu cầu tóm tắt cuộc họp.', '', '#ED4245', '', isEphemeral, parsed.userId);
			return true;
		}

		if (parsed.action !== 'confirm') {
			return true;
		}

		const voiceChannelId = buttonExtra?.voiceChannelId;
		if (!voiceChannelId || !parsed.messageId) {
			this.logger.warn(`Invalid hashtag summary button payload: ${event.button_id}`);
			await this.updateConfirmationMessage(
				event,
				'Meeting Summary',
				'Có lỗi hệ thống xảy ra, vui lòng thử lại.',
				'#ED4245',
				'',
				isEphemeral,
				parsed.userId
			);
			return true;
		}

		try {
			await this.sttService.insertDraftMeetingSummary(event.channel_id, voiceChannelId, parsed.messageId, new Date());
			const voiceChannelName = this.getVoiceChannelName(voiceChannelId);
			await this.updateConfirmationMessage(
				event,
				`Bật Agent để bắt đầu tóm tắt cuộc hội thoại tại #${voiceChannelName}`,
				'',
				'#57F287',
				MessageHashtagService.SUMMARY_CONFIRM_IMAGE_URL,
				isEphemeral,
				parsed.userId
			);
		} catch (error) {
			this.logger.error('Failed to create meeting summary draft from hashtag confirmation.', error);
			await this.updateConfirmationMessage(
				event,
				'Meeting Summary',
				'Có lỗi hệ thống xảy ra, vui lòng thử lại sau.',
				'#ED4245',
				'',
				isEphemeral,
				parsed.userId
			);
		}

		return true;
	}

	private buildConfirmationContent(
		interactionFunction: InteractionFunction,
		originMessageId: string,
		ownerId: string,
		voiceChannelId: string,
		description: string,
		isEphemeral: boolean
	): ChannelMessageContent {
		const embed = new InteractiveBuilder('Meeting Summary')
			.setDescription(description)
			.setImage(MessageHashtagService.SUMMARY_CONFIRM_IMAGE_URL)
			.build();
		embed.color = randomEmbedColor();
		return {
			embed: [embed],
		};
	}

	private encodeHashtagButtonExtra(isEphemeral: boolean, voiceChannelId?: string): string {
		const payload: HashtagSummaryButtonExtra = { isEphemeral };
		if (voiceChannelId) {
			payload.voiceChannelId = voiceChannelId;
		}
		return JSON.stringify(payload);
	}

	private parseHashtagButtonExtra(extra?: string): HashtagSummaryButtonExtra | null {
		if (!extra) {
			return null;
		}

		try {
			const parsed = JSON.parse(extra) as Partial<HashtagSummaryButtonExtra>;
			if (typeof parsed.isEphemeral !== 'boolean') {
				return null;
			}

			return {
				isEphemeral: parsed.isEphemeral,
				voiceChannelId: parsed.voiceChannelId
			};
		} catch {
			return { isEphemeral: false, voiceChannelId: extra };
		}
	}

	private async updateConfirmationMessage(
		event: MessageButtonClicked,
		title: string,
		description: string,
		color: string,
		image: string,
		isEphemeral: boolean,
		receiverId: string
	): Promise<void> {
		const embed = new InteractiveBuilder(title).setDescription(description).setImage(image).build();
		embed.color = color;
		const content: ChannelMessageContent = {
			embed: [embed],
			components: []
		};

		if (isEphemeral) {
			await this.botService.updateEphemeralMessage(event.channel_id, receiverId, content, event.message_id);
			return;
		}

		await this.botService.updateMessage({
			channel_id: event.channel_id,
			message_id: event.message_id,
			content: {
				type: 'optional',
				content
			}
		});
	}

	private isKomuDailyMeetingMessage(message: ChannelMessage): boolean {
		if (message.username !== MessageHashtagService.KOMU_USERNAME) {
			return false;
		}

		const content = message.content?.t || '';
		return content.includes('Everyone please join the voice channel') || content.includes('Our meeting room is');
	}

	private extractVoiceChannelIdFromHashtag(message: ChannelMessage): string | null {
		const hashtags = Array.isArray(message.content?.hg) ? message.content.hg : [];
		for (const hashtag of hashtags) {
			const channelId = hashtag?.channelId;
			if (!channelId) {
				continue;
			}

			const channel = this.cacheService.getChannel(channelId);
			if (channel?.channelType === MessageHashtagService.VOICE_CHANNEL_TYPE) {
				return channelId;
			}
		}

		return null;
	}

	private extractKomuMeetingChannelId(message: ChannelMessage): string | null {
		return message.content.hg?.find((hg) => hg?.channelId)?.channelId ?? null;
	}

	private async getProjectPmUserId(channelId: string): Promise<string | null> {
		const project = await this.prisma.projects.findFirst({
			where: { channel_id: channelId },
			select: { pm_user_id: true }
		});

		return project?.pm_user_id ?? null;
	}

	private getVoiceChannelName(voiceChannelId: string): string {
		const voiceChannel = this.cacheService.getChannel(voiceChannelId);
		return voiceChannel?.channelName || voiceChannelId;
	}
}
