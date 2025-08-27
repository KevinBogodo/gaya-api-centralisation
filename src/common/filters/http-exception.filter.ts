import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { I18nContext } from 'nestjs-i18n';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest();
    const i18n = I18nContext.current();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      message = exception.message;
    } else {
      // Log les erreurs non-HTTP pour debugging
      this.logger.error('Unhandled exception:', exception);
    }
    
    // Gérer les différents types d'erreurs avec i18n
    if (status === HttpStatus.UNAUTHORIZED) {
      message = i18n ? 
        i18n.translate('messages.auth.unauthorized') || exception.message :
        exception.message;
    } else if (status === HttpStatus.FORBIDDEN) {
      message = i18n ? 
        i18n.translate('messages.common.forbidden') || exception.message :
        exception.message;
    } else if (status === HttpStatus.NOT_FOUND) {
      message = i18n ? 
        i18n.translate('messages.common.not_found') || exception.message :
        exception.message;
    } else if (status === HttpStatus.BAD_REQUEST) {
      message = i18n ? 
        i18n.translate('messages.common.bad_request') || exception.message :
        exception.message;
    }

    const errorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message: message,
    };

    response.status(status).json(errorResponse);
  }
}